-- tb_output 테이블에 busi_num 컬럼 추가
ALTER TABLE tb_output ADD COLUMN busi_num VARCHAR(20);

-- 기존 데이터 업데이트 (필요한 경우)
-- UPDATE tb_output SET busi_num = (SELECT busi_num FROM tb_al_strength WHERE tb_al_strength.strength_idx = tb_output.strength_idx); 