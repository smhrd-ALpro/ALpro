#!/usr/bin/env python
# coding: utf-8

# In[3]:


get_ipython().system('pip install nbconvert')


# In[5]:


from fastapi import FastAPI
# 1. uvicorn 안에서 작동시킬 객체 생성
# Spring boot RestController 역할ㅠ
app = FastAPI()

# 2. 요청을 받아올 url mapping 잡아주기
@app.get("/") # @app.get("/url값") or @app.post("/url. rkqt")
def test(test : str) : # url값으로 요청이 들어왔을 때, 실행할 함수 작성
    # 받아올 데이터 키값?? ---> get 방식은 queryString 형식으로 데이터를 받아옴
    # queryString 이란? url? key=value --> key 값
    # 요청 시 수집할 데이터가 있다면, 매개변수로 받아오면 됨
    # (받아올 데이터 키값 : 자료형)
    test +="fast 결과값"
    return {"test" : test}


# In[ ]:




