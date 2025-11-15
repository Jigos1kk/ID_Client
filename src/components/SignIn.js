import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom'
import CryptoJS from 'crypto-js'
import {
  Box,
  FormControlLabel
} from '@mui/material';
import {
  Visibility,
  VisibilityOff
} from '@mui/icons-material';


function SignIn({ onLoadingChange, onActiveTabChange }) {
    const [showPassword, setShowPassword] = useState(false);
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [is_remember, setIsRemember] = useState(false);
    const [params, setParam] = useSearchParams()

    const [error, setError] = useState({
        set: false,
        error: '',
        field: '',
        type: ''
    })

    const alertError = () => {
        if (error.set) {
            return (
                <Box className="alert alert--error" type={error.type} field={error.field} sx={{
                    borderRadius: 5,
                }}>
                    {error.error}
                </Box>
            )
        }
    }

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const handleReload = () => {
        window.location.reload();
    };

    const inputLogin = (e) => {
        setIdentifier(e.target.value)
    };

    const inputPassword = (e) => {
        setPassword(e.target.value)
    };

    const changeIsRemember = () => {
        setIsRemember(!is_remember)
    };


    const handleSignIn = async () => {
        if (!identifier || !password) {
            setError({ set: true, error: 'Пожалуйста, заполните все поля', field: '', type: 'error' });
            return;
        }

        if (onLoadingChange) onLoadingChange(true);
        setError({ set: false, error: '', field: '', type: '' });
        const data = {
            identifier,
            password: CryptoJS.AES.encrypt(password, process.env.REACT_APP_CLIENT_SECRET).toString(),
            is_remember,
            client_id: params.get('client_id') || process.env.REACT_APP_CLIENT_ID,
            redirect_uri: params.get('redirect_uri') || process.env.REACT_APP_REDIRECT_URI,
            state: params.get('state') || ''
        }

        try {
            const response = await fetch(`${process.env.REACT_APP_API_URL}/oauth/sign-in`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            })

            const req = await response.json();
            if (!response.ok) {
                setError({ set: true, ...req });
            } else {
                window.location.replace(req.redirectUrl)
            }
        } catch (error) {
            setError({ set: true, error: 'Ошибка сети', field: '', type: 'error' });
        }
        if (onLoadingChange) onLoadingChange(false);
    }

    return (
        <Box sx={{
            mt: 4,
            width: "100%"
        }}>
            <Box onInput={inputLogin} component="input" className={`form form__input ${error.set ? 'form__input--error' : ''}`} placeholder='Почта или логин' sx={{
                borderRadius: 5
            }} />
            <Box className="form form__input-wrapper" sx={{
                mt: 2,
                width: '100%'
            }}>
                <Box
                    onInput={inputPassword}
                    component="input"
                    type={showPassword ? 'text' : 'password'}
                    className={`form form__input ${error.set ? 'form__input--error' : ''}`}
                    placeholder='Пароль'
                    sx={{
                        borderRadius: 5,
                        width: '100%',
                        pr: '58px'
                    }}
                />
                <Box
                    component="button"
                    type='button'
                    className='btn btn--sm btn--square btn--ghost'
                    onClick={togglePasswordVisibility}
                    sx={{
                        position: "absolute",
                        top: 2.55,
                        right: 2.55,
                        borderRadius: 4.5,
                    }}
                >
                    {showPassword ? <Visibility /> : <VisibilityOff />}
                </Box>
            </Box>
            <Box sx={{ mt: 1 }}>{alertError()}</Box>
            <Box sx={{ mt: 2, boxSizing: "border-box" }}>
                <FormControlLabel
                    sx={{ ml: 0 }}
                    control={<Box onChange={changeIsRemember} sx={{ borderRadius: 1.5 }} component="input" type='checkbox' className='form form__checkbox' />}
                    label={<Box component="span" sx={{ ml: 1 }}>Запомнить меня</Box>}
                />
            </Box>
            <Box onClick={handleSignIn} component="button" className='btn btn--full-width btn--md btn--primary' sx={{
                mt: 3,
                fontFamily: "inherit",
                borderRadius: 5
            }}>Войти</Box>
            <Box onClick={() => onActiveTabChange("signUp")} component="button" className='btn btn--full-width btn--md btn--secondary' sx={{
                mt: 1,
                fontFamily: "inherit",
                borderRadius: 5
            }}>Зарегистрироваться</Box>
        </Box>
    )
}

export default SignIn
