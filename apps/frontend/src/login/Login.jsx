import { useState, useEffect } from 'react';
import './Login.css';
import Profile from '../profile/Profile';
import { authAPI } from '../api/axiosInstance';

const Login = ({ user, setUser, isDarkMode, setIsDarkMode }) => {
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [loginMethod, setLoginMethod] = useState(null); 
  const [isSignupMode, setIsSignupMode] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const GOOGLE_CLIENT_ID = "660243730355-gguu49undb138bsrov0vm5kif6qt4h1t.apps.googleusercontent.com";

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) setEmailError("");
    else if (!regex.test(email)) setEmailError("올바른 이메일 형식이 아닙니다.");
    else setEmailError("");
  };

  const resetForms = () => {
    setLoginForm({ email: '', password: '' });
    setSignupForm({ name: '', email: '', password: '', confirmPassword: '' });
    setEmailError("");
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showAccountModal && !event.target.closest('.modal-container') && !event.target.closest('.login-btn')) {
        setShowAccountModal(false);
        resetForms();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showAccountModal]);

  useEffect(() => {
    /* global google */
    if (loginMethod === 'google' && window.google) {
      google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleResponse,
      });
      google.accounts.id.renderButton(
        document.getElementById("googleBtn"),
        { theme: "outline", size: "large", width: 300 }
      );
    }
  }, [loginMethod]);

  // ✅ 구글 로그인 핸들러 수정
  const handleGoogleResponse = async (response) => {
    setIsLoading(true);
    try {
      // 1. 백엔드로 구글 'idToken' 전송 (response.credential이 원본 JWT 토큰임)
      const backendResponse = await authAPI.googleLogin(response.credential);

      if (backendResponse.success && backendResponse.data) {
        // 2. 서버에서 발급한 우리 서비스용 JWT 저장
        localStorage.setItem('accessToken', backendResponse.data.accessToken);
        localStorage.setItem('refreshToken', backendResponse.data.refreshToken);

        // 3. 사용자 정보 설정 (백엔드에서 내려준 정보를 우선 사용)
        const userData = {
          name: backendResponse.data.name,
          email: backendResponse.data.email,
          picture: backendResponse.data.picture || null,
          loginType: 'google'
        };

        setUser(userData);
        localStorage.setItem('user_data', JSON.stringify(userData));
        setShowAccountModal(false);
        resetForms();
      }
    } catch (error) {
      console.error('구글 로그인 실패:', error);
      const errorMessage = error.response?.data?.message || '구글 로그인 중 오류가 발생했습니다.';
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginClick = () => {
    resetForms();
    setShowAccountModal(true);
    setLoginMethod(null);
    setIsSignupMode(false);
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (emailError) return;
    if (signupForm.password !== signupForm.confirmPassword) {
      alert('비밀번호가 일치하지 않습니다');
      return;
    }
    setIsLoading(true);
    try {
      const response = await authAPI.signup(signupForm.email, signupForm.name, signupForm.password);
      if (response.success) {
        alert('회원가입이 완료되었습니다! 로그인 해주세요.');
        setIsSignupMode(false);
        resetForms();
      }
    } catch (error) {
      alert(error.response?.data?.message || '회원가입 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSiteLogin = async (e) => {
    e.preventDefault();
    if (emailError) return;
    setIsLoading(true);
    try {
      const response = await authAPI.login(loginForm.email, loginForm.password);
      if (response.success && response.data) {
        localStorage.setItem('accessToken', response.data.accessToken);
        localStorage.setItem('refreshToken', response.data.refreshToken);
        const userData = {
          name: response.data.name,
          email: response.data.email,
          picture: null,
          loginType: 'site'
        };
        setUser(userData);
        localStorage.setItem('user_data', JSON.stringify(userData));
        setShowAccountModal(false);
        resetForms();
      }
    } catch (error) {
      alert(error.response?.data?.message || '이메일 또는 비밀번호가 일치하지 않습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('로그아웃 하시겠습니까?')) {
      setUser(null);
      localStorage.removeItem('user_data');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('active_calendar_id');
    }
  };

  return (
    <div className="login-container">
      {user ? (
        <>
          <div className="user-profile" onClick={() => setShowProfileModal(true)} style={{ cursor: 'pointer' }}>
            <div className="profile-circle">{user.name ? user.name[0].toUpperCase() : 'U'}</div>
            <span className="user-name">{user.name}</span>
          </div>
          <button onClick={handleLogout} className="logout-btn">로그아웃</button>
          {showProfileModal && (
            <Profile user={user} setUser={setUser} onClose={() => setShowProfileModal(false)} isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
          )}
        </>
      ) : (
        <div className="account-dropdown">
          <button onClick={handleLoginClick} className="login-btn">로그인</button>
          {showAccountModal && (
            <div className="modal-container">
              {!loginMethod ? (
                <div>
                  <div className="modal-header">
                    <h3 className="modal-title">로그인</h3>
                    <p className="modal-subtitle">프로젝트를 시작하려면 로그인하세요</p>
                  </div>
                  <div className="btn-col">
                    <button onClick={() => setLoginMethod('site')} className="site-login-btn">이메일로 로그인</button>
                    <div className="divider"><div className="line"></div><span className="divider-text">또는</span><div className="line"></div></div>
                    <button onClick={() => setLoginMethod('google')} className="google-login-btn" disabled={isLoading}>
                      <span style={{ marginRight: '8px' }}>🌐</span> 구글 계정으로 로그인
                    </button>
                  </div>
                  <button onClick={() => setShowAccountModal(false)} className="cancel-btn">취소</button>
                </div>
              ) : loginMethod === 'site' ? (
                <div>
                  <button onClick={() => { setLoginMethod(null); resetForms(); }} className="back-btn">←</button>
                  <h3 className="modal-title">{isSignupMode ? '회원가입' : '로그인'}</h3>
                  <form onSubmit={isSignupMode ? handleSignup : handleSiteLogin}>
                    {isSignupMode && (
                      <div className="input-group">
                        <label className="input-label">이름</label>
                        <input type="text" value={signupForm.name} onChange={(e) => setSignupForm({...signupForm, name: e.target.value})} className="form-input" disabled={isLoading} required />
                      </div>
                    )}
                    <div className="input-group">
                      <label className="input-label">이메일</label>
                      <input type="email" value={isSignupMode ? signupForm.email : loginForm.email} onChange={(e) => {
                          const val = e.target.value;
                          if (isSignupMode) setSignupForm({...signupForm, email: val});
                          else setLoginForm({...loginForm, email: val});
                          validateEmail(val);
                        }} className={`form-input ${emailError ? 'input-error' : ''}`} placeholder="example@email.com" disabled={isLoading} required />
                      {emailError && <p className="error-message">{emailError}</p>}
                    </div>
                    <div className="input-group">
                      <label className="input-label">비밀번호</label>
                      <input type="password" value={isSignupMode ? signupForm.password : loginForm.password} onChange={(e) => isSignupMode ? setSignupForm({...signupForm, password: e.target.value}) : setLoginForm({...loginForm, password: e.target.value})} className="form-input" disabled={isLoading} required />
                    </div>
                    {isSignupMode && (
                      <div className="input-group">
                        <label className="input-label">비밀번호 확인</label>
                        <input type="password" value={signupForm.confirmPassword} onChange={(e) => setSignupForm({...signupForm, confirmPassword: e.target.value})} className="form-input" disabled={isLoading} required />
                      </div>
                    )}
                    <button type="submit" className={`submit-btn ${emailError || isLoading ? 'disabled' : ''}`} disabled={!!emailError || isLoading}>
                      {isLoading ? '처리 중...' : (isSignupMode ? '가입하기' : '로그인')}
                    </button>
                    <div className="switch-mode-text">
                      <span className="switch-msg">{isSignupMode ? '이미 계정이 있나요?' : '계정이 없으신가요?'} </span>
                      <button type="button" onClick={() => { setIsSignupMode(!isSignupMode); resetForms(); }} className="switch-btn" disabled={isLoading}>
                        {isSignupMode ? '로그인' : '회원가입'}
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div>
                  <button onClick={() => setLoginMethod(null)} className="back-btn">←</button>
                  <h3 className="modal-title">구글 로그인</h3>
                  <div id="googleBtn" style={{ marginTop: '20px', display: 'flex', justifyContent: 'center' }}></div>
                  {isLoading && <p style={{textAlign:'center', marginTop:'15px'}}>로그인 중...</p>}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Login;