import React, { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { passwordStrength } from 'check-password-strength';
import CryptoJS from 'crypto-js';
import {
  Box,
  FormControlLabel,
  Alert,
  Paper,
  LinearProgress,
  Typography
} from '@mui/material';
import {
  Visibility,
  VisibilityOff
} from '@mui/icons-material';

function SignUp({ onLoadingChange }) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [params, setParam] = useSearchParams();
    const [strength, setStrength] = useState(null);
    const [showRequirements, setShowRequirements] = useState(false);
    const customOptions = [
        {
            id: 0,
            value: "Слишком слабый",
            minDiversity: 0,
            minLength: 0
        },
        {
            id: 1,
            value: "Слабый",
            minDiversity: 2,
            minLength: 8
        },
        {
            id: 2,
            value: "Средний",
            minDiversity: 3,
            minLength: 8
        },
        {
            id: 3,
            value: "Сильный",
            minDiversity: 4,
            minLength: 8
        }
    ];

    // Дополнительные настройки с регулярными выражениями
    const customRules = {
        minLength: 8,
        maxLength: 32,
        contains: [
            {
                pattern: /[a-z]/,
                message: "строчные латинские буквы"
            },
            {
                pattern: /[A-Z]/,
                message: "прописные латинские буквы"
            },
            {
                pattern: /[0-9]/,
                message: "цифры"
            },
            {
                pattern: /[@#$%^&/*)(+=_-]/,
                message: "символы @ # $ % ^ & / * ) ( + = - _"
            }
        ]
    };

    const [error, setError] = useState({
        set: false,
        error: '',
        field: '',
        type: ''
    });

    const refPassword = useRef(null)

    const alertError = () => {
        if (error.set) {
            return (
                <Box className="alert alert--error" type={error.type} field={error.field} sx={{
                    borderRadius: 5,
                }}>
                    {error.error}
                </Box>
            );
        }
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const toggleConfirmPasswordVisibility = () => {
        setShowConfirmPassword(!showConfirmPassword);
    };

    const inputEmail = (e) => {
        setEmail(e.target.value);
    };

    const inputPassword = (e) => {
        const newPassword = e.target.value;
        setPassword(newPassword);

        if (newPassword.length > 0) {
            const result = passwordStrength(newPassword, customOptions);
            setStrength(result);
        } else {
            setStrength(null);
        }
    };

    const getStrengthText = (id) => {
        switch(id) {
            case 0: return 'Очень слабый';
            case 1: return 'Слабый';
            case 2: return 'Средний';
            case 3: return 'Сильный';
            default: return 'Введите пароль';
        }
    };

    const getStrengthColor = (id) => {
        switch(id) {
            case 0: return '#E63B3B';
            case 1: return '#FC636B';
            case 2: return '#13BE8B';
            case 3: return '#10A176';
            default: return '#b4bbb9';
        }
    };

    const inputConfirmPassword = (e) => {
        setConfirmPassword(e.target.value);
    };

    const inputFirstName = (e) => {
        setFirstName(e.target.value);
    };

    const inputLastName = (e) => {
        setLastName(e.target.value);
    };

    const handleSignUp = async () => {
        if (onLoadingChange) onLoadingChange(true);
        setError({ set: false });

        if (password !== confirmPassword) {
            setError({ set: true, error: 'Пароли не совпадают', field: 'confirmPassword', type: 'error' });
            if (onLoadingChange) onLoadingChange(false);
            return;
        }

        const data = {
            email,
            password: CryptoJS.AES.encrypt(password, process.env.REACT_APP_CLIENT_SECRET).toString(),
            firstName,
            lastName,
            client_id: params.get('client_id') || process.env.REACT_APP_CLIENT_ID,
            redirect_uri: params.get('redirect_uri') || process.env.REACT_APP_REDIRECT_URI,
            state: params.get('state') || ''
        };

        try {
            const response = await fetch(`${process.env.REACT_APP_API_URL}/oauth/sign-up`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const req = await response.json();
            if (!response.ok) {
                setError({ set: true, ...req });
            } else {
                // Successfully signed up, maybe redirect to sign in or auto login
                setError({ set: true, error: 'Регистрация успешна! Теперь войдите в систему.', type: 'success' });
                // Could switch to sign in tab here
            }
        } catch (err) {
            setError({ set: true, error: 'Ошибка сети', type: 'error' });
        }

        if (onLoadingChange) onLoadingChange(false);
    };

    return (
        <Box sx={{
            mt: 2,
            width: "100%"
        }}>
            <Box component="input" className={`form form__input ${error.set && error.field === 'firstName' ? 'form__input--error' : ''}`} placeholder='Имя' sx={{
                borderRadius: 5
            }} onInput={inputFirstName} />
            <Box component="input" className={`form form__input ${error.set && error.field === 'lastName' ? 'form__input--error' : ''}`} placeholder='Фамилия' sx={{
                borderRadius: 5,
                mt: 2
            }} onInput={inputLastName} />
            <Box onInput={inputEmail} component="input" className={`form form__input ${error.set && error.field === 'email' ? 'form__input--error' : ''}`} placeholder='Email' sx={{
                borderRadius: 5,
                mt: 2
            }} />
            <Box className="form form__input-wrapper" sx={{
                mt: 2,
                position: 'relative',
                width: '100%'
            }}>
                <Box
                    ref={refPassword}
                    onInput={inputPassword}
                    onFocus={() => setShowRequirements(true)}
                    onBlur={() => setShowRequirements(false)}
                    component="input"
                    type={showPassword ? 'text' : 'password'}
                    className={`form form__input ${error.set && error.field === 'password' ? 'form__input--error' : ''}`}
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
            <Box sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', gap: 0.5, mb: 1, alignItems: 'center' }}>
                    {[0, 1, 2, 3].map((index) => (
                        <LinearProgress
                            key={index}
                            variant="determinate"
                            value={strength && index <= strength.id ? 100 : 0}
                            sx={{
                                flex: 1,
                                height: 6,
                                borderRadius: 3,
                                backgroundColor: 'grey.100',
                                transition: 'all 0.3s ease-in-out',
                                transform: strength && index <= strength.id ? 'scaleY(1.1)' : 'scaleY(1)',
                                '& .MuiLinearProgress-bar': {
                                    backgroundColor: getStrengthColor(strength?.id),
                                    borderRadius: 3,
                                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                                    boxShadow: strength && index <= strength.id ?
                                        `0 0 8px ${getStrengthColor(strength?.id)}40` : 'none',
                                }
                            }}
                        />
                    ))}
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        width: '100%',
                        mt: 1
                    }}
                >
                    <Box
                        variant="caption"
                        color="text.secondary"
                        sx={{ fontSize: '0.75rem', fontFamily: "inherit", }}
                    >
                        Уровень сложности пароля
                    </Box>

                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1
                        }}
                    >
                        <Box
                            variant="body2"
                            sx={{
                                fontWeight: 500,
                                fontFamily: "inherit",
                                color: getStrengthColor(strength?.id),
                                fontSize: '0.875rem'
                            }}
                        >
                            {getStrengthText(strength?.id)}
                        </Box>
                    </Box>
                </Box>
            </Box>
            <Box sx={{ mt: 1 }}>{alertError()}</Box>
            <Box onClick={handleSignUp} component="button" className='btn btn--full-width btn--md btn--primary' align="center" sx={{
                mt: 2,
                fontFamily: "inherit",
                borderRadius: 5
            }}>Зарегистрироваться</Box>
        </Box>
    );
}

export default SignUp;
