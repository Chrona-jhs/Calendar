import { useState } from 'react';
import './Profile.css';
import { userAPI } from '../api/userApi';

const Profile = ({ user, setUser, onClose, isDarkMode }) => {
  const [newName, setNewName] = useState(user.name);
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber || '');

  // 비밀번호 변경 관련 상태
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [showPwChange, setShowPwChange] = useState(false);

  const handleSave = async () => {
    if (!newName.trim()) {
      alert("이름을 입력해주세요.");
      return;
    }

    try {
      // 1. 프로필 업데이트 (이름, 전화번호)
      const updateResponse = await userAPI.updateProfile({
        name: newName,
        phoneNumber: phoneNumber.trim() || null
      });
      const updatedUserData = updateResponse.data ?? updateResponse;

      // 2. 비밀번호 변경 (조건부 실행 - 별도 API 사용)
      if (user.loginType === 'site' && showPwChange) {
        if (!currentPw || !newPw) {
          alert("비밀번호를 입력해주세요.");
          return;
        }
        await userAPI.changePassword({
          currentPassword: currentPw,
          newPassword: newPw
        });
      }

      // 3. 로컬 상태 업데이트
      const updatedUser = {
        ...user,
        name: updatedUserData.name || newName,
        email: updatedUserData.email || user.email,
        phoneNumber: updatedUserData.phoneNumber || null
      };
      setUser(updatedUser);
      localStorage.setItem('user_data', JSON.stringify(updatedUser));

      alert("프로필이 저장되었습니다!");
      setCurrentPw('');
      setNewPw('');
      setShowPwChange(false);
      onClose();
    } catch (error) {
      console.error('프로필 저장 실패', error);
      alert(error.response?.data?.message || '프로필 저장에 실패했습니다.');
    }
  };

  return (
    <div className="profile-overlay" onClick={onClose}>
      <div className={`profile-modal ${isDarkMode ? 'dark' : ''}`} onClick={(e) => e.stopPropagation()}>
        <div className="profile-header">
          <h3>프로필 설정</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="profile-body">
          {/* --- 프로필 미리보기 (클릭 기능 제거됨) --- */}
          <div className="profile-preview">
            <div 
              className="big-profile-circle" 
              style={{ 
                // 유효한 이미지 URL이면 보여주고, 없으면 배경색만 사용
                backgroundImage: (user.picture && user.picture.startsWith('http') && !user.picture.includes('placeholder')) ? `url(${user.picture})` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                color: (user.picture && user.picture.startsWith('http') && !user.picture.includes('placeholder')) ? 'transparent' : '#fff'
              }}
            >
              {user.name ? user.name[0].toUpperCase() : 'U'}
            </div>
          </div>

          <div className="input-group">
            <label>이름</label>
            <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} className="form-input" />
          </div>

          <div className="input-group">
            <label>이메일</label>
            <input type="email" value={user.email} disabled className="form-input" style={{ cursor: 'not-allowed', opacity: 0.7 }} />
          </div>

          <div className="input-group">
            <label>전화번호</label>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="form-input"
              placeholder="010-1234-5678"
            />
          </div>

          {/* --- 비밀번호 변경 (구글 로그인은 불가) --- */}
          {user.loginType === 'site' && (
            <div className="password-section">
              <button className="accordion-btn" onClick={() => setShowPwChange(!showPwChange)}>
                비밀번호 변경 {showPwChange ? '▲' : '▼'}
              </button>
              
              {showPwChange && (
                <form>
                  <input type="hidden" autoComplete="username" value={user.email} readOnly />
                  <div className="password-inputs">
                    <input 
                      type="password" 
                      placeholder="현재 비밀번호" 
                      value={currentPw}
                      onChange={(e) => setCurrentPw(e.target.value)}
                      className="form-input"
                      autoComplete="current-password"
                    />
                    <input 
                      type="password" 
                      placeholder="새 비밀번호" 
                      value={newPw}
                      onChange={(e) => setNewPw(e.target.value)}
                      className="form-input" 
                      style={{ marginTop: '8px' }}
                      autoComplete="new-password"
                    />
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        <div className="profile-footer">
          <button className="save-btn" onClick={handleSave}>저장하기</button>
        </div>
      </div>
    </div>
  );
};

export default Profile;