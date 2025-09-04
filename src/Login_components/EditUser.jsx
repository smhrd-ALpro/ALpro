import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../Login_style/EditUser.css';

const EditUser = () => {
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState({
        name: 'User',
        password: '',
        passwordConfirm: '',
        email: 'ExJooide',
        emailDomain: 'naver.com',
        interests: [],
        bio: ''
    });

    const [errors, setErrors] = useState({});
    const [isNicknameChecked, setIsNicknameChecked] = useState(false);

    const emailDomains = ['naver.com', 'gmail.com', 'daum.net', 'yahoo.com'];

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setUserInfo(prev => ({
            ...prev,
            [name]: value
        }));

        if (name === 'nickname') {
            setIsNicknameChecked(false);
        }

        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleInterestToggle = (interestId) => {
        setUserInfo(prev => ({
            ...prev,
            interests: prev.interests.includes(interestId)
                ? prev.interests.filter(id => id !== interestId)
                : [...prev.interests, interestId]
        }));
    };

    const validateForm = () => {
        const newErrors = {};

        if (!userInfo.password.trim()) {
            newErrors.password = '비밀번호를 입력해주세요.';
        } else if (userInfo.password.length < 8) {
            newErrors.password = '8자 이상 입력해주세요.';
        }

        if (!userInfo.passwordConfirm.trim()) {
            newErrors.passwordConfirm = '비밀번호 확인을 입력해주세요.';
        } else if (userInfo.password !== userInfo.passwordConfirm) {
            newErrors.passwordConfirm = '비밀번호가 일치하지 않습니다.';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (validateForm()) {
            console.log('사용자 정보 업데이트:', userInfo);
            alert('사용자 정보가 성공적으로 업데이트되었습니다!');
        }
    };

    const handleCancel = () => {
        if (window.confirm('변경사항이 저장되지 않습니다. 취소하시겠습니까?')) {
            window.history.back();
        }
    };

    const handleLogout = () => {
        if (window.confirm('로그아웃하시겠습니까?')) {
            localStorage.removeItem('jwt_token');
            localStorage.removeItem('user');
            localStorage.removeItem('user_type');
            localStorage.removeItem('rememberLogin');
            window.dispatchEvent(new Event('loginStatusChanged'));
            navigate('/login');
        }
    };

    return (
        <div className="edit-container">
            <div className="edit-header">
                <img
                    src="/api/placeholder/100/100"
                    alt="프로필 이미지"
                    className="edit-profile-image"
                />
                <h1 className="edit-title">User</h1>
            </div>

            <form className="edit-form" onSubmit={handleSubmit}>

                <div className="edit-form-group">
                    <label className="edit-label">비밀번호</label>
                    <div className="edit-input-container">
                        <input
                            type="password"
                            name="password"
                            value={userInfo.password}
                            onChange={handleInputChange}
                            className={`edit-input ${errors.password ? 'edit-input-error' : ''}`}
                            placeholder="8~16자/영문, 숫자, 특수문자 조합 등을 가능"
                        />
                        {errors.password && <span className="edit-error-message">{errors.password}</span>}
                    </div>
                </div>

                <div className="edit-form-group">
                    <label className="edit-label">비밀번호 확인</label>
                    <div className="edit-input-container">
                        <input
                            type="password"
                            name="passwordConfirm"
                            value={userInfo.passwordConfirm}
                            onChange={handleInputChange}
                            className={`edit-input ${errors.passwordConfirm ? 'edit-input-error' : ''}`}
                            placeholder="8~16자/영문, 숫자, 특수문자 조합 등을 가능"
                        />
                        {errors.passwordConfirm && <span className="edit-error-message">{errors.passwordConfirm}</span>}
                    </div>
                </div>

                <div className="edit-form-group">
                    <label className="edit-label">이메일</label>
                    <div className="edit-input-container">
                        <div className="edit-email-container">
                            <input
                                type="text"
                                name="email"
                                value={userInfo.email}
                                onChange={handleInputChange}
                                className="edit-input"
                                placeholder="ExJooide"
                            />
                            <span className="edit-email-at">@</span>
                            <select
                                name="emailDomain"
                                value={userInfo.emailDomain}
                                onChange={handleInputChange}
                                className="edit-select"
                            >
                                {emailDomains.map(domain => (
                                    <option key={domain} value={domain}>{domain}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="edit-buttons">
                    <button
                        type="button"
                        onClick={handleCancel}
                        className="edit-button edit-button-cancel"
                    >
                        취소
                    </button>
                    <button
                        type="submit"
                        className="edit-button edit-button-submit"
                    >
                        수정
                    </button>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="edit-button edit-button-logout"
                    >
                        로그아웃
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditUser;