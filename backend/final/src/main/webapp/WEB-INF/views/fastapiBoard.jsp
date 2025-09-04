<%@ page language="java" contentType="text/html; charset=UTF-8"
	pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c"%>
<c:set var="cpath" value="${ pageContext.request.contextPath }"/>
<!DOCTYPE html>
<html lang="en">

<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Document</title>
<!-- Latest compiled and minified CSS -->
<link rel="stylesheet"
	href="https://maxcdn.bootstrapcdn.com/bootstrap/3.4.1/css/bootstrap.min.css">

<!-- jQuery library -->
<script
	src="https://ajax.googleapis.com/ajax/libs/jquery/3.7.1/jquery.min.js"></script>

<!-- Latest compiled JavaScript -->
<script
	src="https://maxcdn.bootstrapcdn.com/bootstrap/3.4.1/js/bootstrap.min.js"></script>
</head>
<body>
	<div class="jumbotron text-center">
			<h1>빅데이터반 게시판</h1>
			<p>스프링 부트를 활용하여, 다 함께 게시판을 만들어 보기</p>
		</div>
	<div class="container">
			<table class="table table-striped table-bordered table-hover">
			<tr>
				<th>전송할 데이터</th>
				<td>
					<input class="form-control" type="text" id="text">
				</td>
				<td>
					<input class="form-control" type="file" id="file">
				</td>
			</tr>
			<tr>
				<td colspan="3">
					<button id="btn" class="btn btn-success" >전송</button>
					<button id="btn_file" class="btn btn-success" >파일 전송</button>
				</td>
			</tr>
		</table>
		
		<a href="${cpath}"><button class="btn btn-success">뒤로가기</button></a>
	</div>
	<div class="container">
			<table class="table table-striped table-bordered table-hover">
			<tr>
				<th>수집할 데이터</th>
				<td>
					<input class="form-control" type="text" id="search">
				</td>
			</tr>
			<tr>
				<td colspan="2">
					<button id="btn_search" class="btn btn-success" >전송</button>
				</td>
			</tr>
			<tr>
				<th>수집한 이미지</th>
				<td id="img_area"></td>
				</tr>
		</table>
		
		<a href="${cpath}"><button class="btn btn-success">뒤로가기</button></a>
	</div>
	
	
	<script src="https://cdn.jsdelivr.net/npm/axios/dist/axios.min.js"></script>
	<script>
		// input 태그에 입력한 text 데이터를 -> fast api 전송 -> 결과값 받아옴
		// 1. 필요한 태그 가져오기
		const text = document.getElementById("text"); 
		const btn = document.getElementById("btn"); 
		// 2. 버튼을 클릭했을 때, 이벤트 처리하기
		btn.onclick = function(){
			// 3. axios 통신을 써서 fastAPI url 데이터 전송
			// -> input 태그 안에 있는 글자를 가져와서 전송
			axios.get("http://127.0.0.1:8000/", {
				params : {
					test : text.value
				}
			}).then((res) =>{
			// 4. 결과값을 받아와서 console에 출력 
				console.log(res.data.test);
			}).catch(err=>{
				console.error(err);
			})
		}
		/////////////////////////////////////////////////////////////////////
		// axios 통신으로 파일 전송하는 방법
		const file = document.getElementById("file"); 
		const btn_file = document.getElementById("btn_file"); 
		btn_file.onclick = function(){

			// 파일 형태로 데이터를 보낼 때는, formData 자료형 사용
			const formData = new FormData();
			// input type은 file이라는 태그에서
			// 첨부된 파일을 가져오는 방법
			// 태그명.files[0]
			console.log(file.files[0])		
			formData.append("file", file.files[0]);
			// 파일 전송할때는, 전송방식은 post로
			axios.post("http://127.0.0.1:8000/files", formData, {
				headers : {
					"Content-type" : "multipart/form-data"
				}
			}).then((res)=>{
				console.log(res.data.file_name);
			})
			
			
		}
		///////////////////////////////////////////////////////////
		const search = document.getElementById("search"); 
		const btn_search = document.getElementById("btn_search"); 
		
		
		btn_search.onclick = function(){
			console.log(search.value);
			axios.get("http://127.0.0.1:8000/crawling", {
				params : {
					search : search.value
				}
			}).then((res) =>{
				console.log(res.data);
				const img_area = document.getElementById("img_area"); 
				const img = document.createElement("img");
				img.src = res.data.img_src;
				img_area.append(img);
				
			})
		
		}

		
	
	
	</script>
</body>
</html>
			