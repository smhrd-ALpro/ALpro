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
	<div>
		<table class="table table-striped table-bordered table-hover">
			<tr>
				<th>전송할 데이터</th>
				<td>
					<input type="text" id="text">
				</td>
			</tr>
			<tr>
				<td colspan="2">
					<button id="btn" class="btn btn-success" >전송</button>
				</td>
			</tr>
		</table>
		
		<a href="${cpath}"><button class="btn btn-success">뒤로가기</button></a>
	</div>
	<script src="https://cdn.jsdelivr.net/npm/axios/dist/axios.min.js"></script>
	<script>
		
	</script>
</body>
</html>