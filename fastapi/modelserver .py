from fastapi import FastAPI, Request
from pydantic import BaseModel
import pandas as pd
import numpy as np
import joblib
from skopt import gp_minimize
from skopt.space import Real
from sklearn.metrics import r2_score, mean_squared_error, mean_absolute_error
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 또는 ["http://localhost:3000"] 등 프론트엔드 주소 명시도 가능
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. 모델/데이터/패턴 준비 (한번만)
data = pd.read_csv("./data/조성분석_결과_결측치처리.csv")
feature_cols = [
    'first_temperature', 'first_time', 'second_temperature', 'second_time', 'aging_temperature', 'aging_time',
    'si', 'cu', 'fe', 'mn', 'mg', 'sc', 'zr', 'al',
    'first_temperature_is_missing', 'first_time_is_missing', 'second_temperature_is_missing', 'second_time_is_missing',
    'aging_temperature_is_missing', 'aging_time_is_missing', 'fe_is_missing', 'mn_is_missing',
    'mg_is_missing', 'sc_is_missing', 'zr_is_missing'
]

def get_feature_bounds(df, feature_cols, margin=0.1):
    bounds = {}
    for col in feature_cols:
        if '_is_missing' in col: continue
        if col == 'al': continue
        vals = df[col].dropna().unique()
        if len(vals) == 1:
            bounds[col] = (vals[0], vals[0])
        else:
            col_min = df[col].min()
            col_max = df[col].max()
            rng = col_max - col_min
            bounds[col] = (col_min - rng*margin, col_max + rng*margin)
    return bounds

feature_bounds = get_feature_bounds(data, feature_cols, margin=0.1)
feature_bounds.update({
    'first_temperature': (510, 540),
    'first_time': (2, 15)
})

def get_pattern(row):
    return tuple(sorted([col for col in feature_cols if (col in row.index) and (not pd.isna(row[col])) and (('_is_missing' not in col) or (row[col]==0))]))
data['pattern'] = data.apply(get_pattern, axis=1)
unique_patterns = sorted(data['pattern'].unique(), key=lambda x: (len(x), x))

# 모델 불러오기
best_model_uts = joblib.load('./model/best_xgb_model_uts.pkl')
best_model_ys  = joblib.load('./model/best_xgb_model_ys.pkl')
best_model_el  = joblib.load('./model/best_xgb_model_el.pkl')
best_model_hd  = joblib.load('./model/best_xgb_model_hv.pkl')

# 2. Request schema
class StrengthRequest(BaseModel):
    strength_idx: int
    uts: float
    ys: float
    el: float
    hv: float

@app.post("/predict")
def recommend_bo(req: StrengthRequest):
    target = {'uts': req.uts, 'ys': req.ys, 'el': req.el, 'hv': req.hv}
    target_arr = np.array([target['uts'], target['ys'], target['el'], target['hv']])
    results = []

    for pat in unique_patterns:
        opt_cols = [col for col in pat if ('_is_missing' not in col and col != 'al' and feature_bounds[col][0] != feature_bounds[col][1])]
        opt_space = [Real(feature_bounds[col][0], feature_bounds[col][1], name=col) for col in opt_cols]
        fixed_cols = {col: feature_bounds[col][0] for col in pat if ('_is_missing' not in col and col != 'al' and feature_bounds[col][0] == feature_bounds[col][1])}
        if len(opt_cols) == 0 and len(fixed_cols) == 0:
            continue

        seen = set()
        def objective_multi(x):
            X_query = dict(zip(opt_cols, x))
            for col, val in fixed_cols.items():
                X_query[col] = val
            if 'al' in pat:
                al_val = 100 - sum([X_query.get(c, 0) for c in ['si', 'cu', 'fe', 'mn', 'mg', 'sc', 'zr']])
                X_query['al'] = al_val
                if al_val < 0 or al_val > 100:
                    return 1e6
            key = tuple([round(X_query.get(c, 0), 6) for c in opt_cols])
            if key in seen:
                return 1e5
            seen.add(key)
            X_full = {col: X_query[col] if col in X_query else 0 for col in feature_cols}
            for col in feature_cols:
                if '_is_missing' in col:
                    X_full[col] = 0 if col.replace('_is_missing','') in pat else 1
            X_df = pd.DataFrame([X_full])[feature_cols]
            uts_pred = best_model_uts.predict(X_df)[0]
            ys_pred  = best_model_ys.predict(X_df)[0]
            el_pred  = best_model_el.predict(X_df)[0]
            hv_pred  = best_model_hd.predict(X_df)[0]
            error = (uts_pred - target['uts'])**2 * 10.0 \
                  + (ys_pred - target['ys'])**2 * 10.0 \
                  + (el_pred - target['el'])**2 * 1.0 \
                  + (hv_pred - target['hv'])**2 * 1.0
            return error

        res = gp_minimize(
            objective_multi,
            opt_space,
            n_calls=30,
            n_random_starts=10,
            random_state=42
        )

        X_opt = dict(zip(opt_cols, res.x))
        for col, val in fixed_cols.items():
            X_opt[col] = val
        if 'al' in pat:
            al_val = 100 - sum([X_opt.get(c, 0) for c in ['si', 'cu', 'fe', 'mn', 'mg', 'sc', 'zr']])
            X_opt['al'] = al_val

        X_opt_full = {col: X_opt[col] if col in X_opt else 0 for col in feature_cols}
        for col in feature_cols:
            if '_is_missing' in col:
                X_opt_full[col] = 0 if col.replace('_is_missing','') in pat else 1

        X_opt_df = pd.DataFrame([X_opt_full])[feature_cols]
        uts_opt = best_model_uts.predict(X_opt_df)[0]
        ys_opt  = best_model_ys.predict(X_opt_df)[0]
        el_opt  = best_model_el.predict(X_opt_df)[0]
        hv_opt  = best_model_hd.predict(X_opt_df)[0]
        error = res.fun

        pred_arr = np.array([uts_opt, ys_opt, el_opt, hv_opt])
        r2 = r2_score(target_arr, pred_arr)
        mse = mean_squared_error(target_arr, pred_arr)
        mae = mean_absolute_error(target_arr, pred_arr)

        results.append({
            'pattern': pat,
            'X_opt': X_opt_full,
            'uts': uts_opt,
            'ys': ys_opt,
            'el': el_opt,
            'hv': hv_opt,
            'error': error,
            'r2_score': r2,
            'mse': mse,
            'mae': mae
        })

    # 결과 정렬 및 최적값만 리턴
    results_df = pd.DataFrame(results)
    results_df = results_df.sort_values('error')
    best_row = results_df.iloc[0]

    # 리턴 JSON 예시: 조성/공정/예측값/지표 모두 포함
    result_json = {
        "strengthIdx": req.strength_idx,
        # 조성/공정 조건
        "firstTemperature": float(best_row["X_opt"].get("first_temperature", 0)),
        "firstTime": float(best_row["X_opt"].get("first_time", 0)),
        "secondTemperature": float(best_row["X_opt"].get("second_temperature", 0)),
        "secondTime": float(best_row["X_opt"].get("second_time", 0)),
        "agingTemperature": float(best_row["X_opt"].get("aging_temperature", 0)),
        "agingTime": float(best_row["X_opt"].get("aging_time", 0)),
        "si": float(best_row["X_opt"].get("si", 0)),
        "cu": float(best_row["X_opt"].get("cu", 0)),
        "fe": float(best_row["X_opt"].get("fe", 0)),
        "mn": float(best_row["X_opt"].get("mn", 0)),
        "mg": float(best_row["X_opt"].get("mg", 0)),
        "sc": float(best_row["X_opt"].get("sc", 0)),
        "zr": float(best_row["X_opt"].get("zr", 0)),
        "al": float(best_row["X_opt"].get("al", 0)),
        # 예측값
        "ultimateTensileStrengthResult": float(best_row['uts']),
        "yieldStrengthResult": float(best_row['ys']),
        "elongationResult": float(best_row['el']),
        "hardnessResult": float(best_row['hv']),
        # 지표
        "error": float(best_row['error']),
        "r2_score": float(best_row['r2_score']),
        "mse": float(best_row['mse']),
        "mae": float(best_row['mae']),
        "additionalLearning" : 'N'
    }
    return result_json
