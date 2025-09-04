#!/usr/bin/env python
# coding: utf-8

# In[3]:


# get_ipython().system('pip install nbconvert')


# In[5]:


from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from selenium import webdriver as wb  
from selenium.webdriver.common.by import By 
# 1. uvicorn 안에서 작동시킬 객체 생성
# Spring boot RestController 역할

# 크롤링 코드 작성
def crawling(search):   
    driver = wb.Chrome()
    driver.get(f"https://search.naver.com/search.naver?ssc=tab.image.all&where=image&sm=tab_jum&query={search}")
    driver.implicitly_wait(5)
    img = driver.find_element(By.CSS_SELECTOR, "#main_pack > section > div.api_subject_bx._fe_image_tab_grid_root.ani_fadein > div > div > div.image_tile._fe_image_tab_grid > div:nth-child(1) > div > div > div > img")
    img_src = img.get_attribute("src")
    driver.quit()
    return img_src

app = FastAPI()
# CORS(동일출처정책) --> SPringboot에서 접근을 허용할 수 있게 설정해야함
app.add_middleware(
    CORSMiddleware,
    # 요청을 허용할 url [리스트] 형태로 작성
    allow_origins = ["http://localhost:8087/web", "http://localhost:8087", "http://127.0.0.1:8000/cralwling"],
    # 어떤 요청방식을 혀용할건지 [리스트] 형태로 작성 
    allow_methods = ["*"],
    # 어떤 요청 header를 허용할건지 [리스트] 형태로 작성
    allow_headers = ["*"],
    allow_credentials = True
)

# 2. 요청을 받아올 url mapping 잡아주기
@app.get("/") # @app.get("/url값") or @app.post("/url. rkqt")
def test(test : str) : # url값으로 요청이 들어왔을 때, 실행할 함수 작성
    # 받아올 데이터 키값?? ---> get 방식은 queryString 형식으로 데이터를 받아옴
    # queryString 이란? url? key=value --> key 값
    # 요청 시 수집할 데이터가 있다면, 매개변수로 받아오면 됨
    # (받아올 데이터 키값 : 자료형)
    test +=" <<< fast 결과"
    return {"test" : test}
    
@app.post("/files")
def getfile(file : UploadFile=File(...)):
    # model 가지고와서 file 집어놓고 결과값 받아오기
    return {"file_name" : file.filename}

@app.get("/crawling")
# def 함수(변수명 : Union[int, str] = None)
def getImg(search : str):
    img_src = crawling(search)
    return {"img_src": img_src}

# In[ ]:




