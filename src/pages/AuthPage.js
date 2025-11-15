import React, { useRef, useState } from 'react';
import { Helmet } from 'react-helmet'
import background from '../image/background.jpg'
import authIrgupsLogo from '../image/irgups-id-logo-vertical-frame.svg'
import {
  Paper,
  Typography,
  Box,
  CircularProgress
} from '@mui/material';
import {
  ArrowBackIosRounded
} from '@mui/icons-material';
import SignIn from '../components/SignIn';
import SignUp from '../components/SignUp';

function Auth() {
  const [activeTab, setActiveTab] = useState({
    last: "",
    current: "signIn"
  });
  const [loading, setLoading] = useState(false);

  const activeTabTitle = {
    signIn: {
      title: "Авторизация",
      subtitle: "Войдите в систему ИрГУПС"
    },
    signUp: {
      title: " Регистрация",
      subtitle: ""
    },
  }

  const handleLoadingChange = (isLoading) => {
      setLoading(isLoading);
  };

  const handleActiveTabChange = (changeActiveTab) => {
    setActiveTab({
      last: activeTab.current,
      current: changeActiveTab
    });
  };
  const resetActiveTab = () => {
    setActiveTab({
      last: "",
      current: activeTab.last
    });
  }
  

  const handleReload = () => {
      window.location.reload();
  };


  return (
    <div className='main'>
      <Helmet>
        <title>Авторизация</title>
      </Helmet>
      <div className='container'>
        <Paper sx={{
          position: 'relative',
          borderRadius: 8,
          paddingX: 2,
          paddingY: 4,
          width: '340px',
          overflow: 'hidden'
        }}>
          {loading && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                borderRadius: 8,
                zIndex: 10
              }}
            >
              <CircularProgress sx={{
                color: "#10A176",
              }}/>
            </Box>
          )}
          <img
            src={authIrgupsLogo}
            className='auth-logo'
            onClick={handleReload}
          />
          <Box sx={{ ml: 1 }}>
            {activeTab.last && (<Box component="button" className="btn btn--square btn--xsm" sx={{ mb: 1 }} onClick={resetActiveTab}>
              <ArrowBackIosRounded sx={{ fontSize: 14 }} />
            </Box>)}
            <Box sx={{
              mt: 0,
              fontSize: "32px",
              fontWeight: '500'
            }}>
              {activeTabTitle[activeTab.current]?.title}
            </Box>
            <Box sx={{
              mt: 1,
              color: "#91a6a6ff",
              fontSize: "16px",
              fontWeight: '300'
            }}>
              {activeTabTitle[activeTab.current]?.subtitle}
            </Box>
          </Box>
          {activeTab.current === "signIn" && <SignIn onLoadingChange={handleLoadingChange} onActiveTabChange={handleActiveTabChange}  />}
          {activeTab.current === "signUp" && <SignUp onLoadingChange={handleLoadingChange} onActiveTabChange={handleActiveTabChange} />}
        </Paper>
      </div>
    </div>
  );
}

export default Auth;
