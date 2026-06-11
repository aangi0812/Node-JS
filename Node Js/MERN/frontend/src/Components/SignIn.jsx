import React, {useEffect, useState} from 'react';
import '../style/addtask.css';
import {useNavigate} from "react-router-dom";
import Cookies from "universal-cookie";
import { authAPI } from '../services/api';
const SignIn = () => {

    const [userData,setUserData]=useState();
    const navigate =useNavigate();

    const cookies = new Cookies();
    useEffect(() => {
        if (localStorage.getItem('userdata')) {
            navigate('/');
        }
    }, []);
    const handleSignIn= async ()=>{
        const result = await authAPI.signin(userData);

        if (result.success){
            cookies.set("token",result.data?.token);
            localStorage.setItem('userdata',userData?.email)
            window.dispatchEvent(new Event('storage'))
            navigate('/')
        }
        else {
            alert(result.error || "Invalid Credentials");
            navigate('/signin');
        }
    }
    return (
        <div className={'container'}>
            <h1>Sign In</h1>
            <label htmlFor="title">Email</label>
            <input type="email"
                   onChange={(e)=>setUserData({...userData,email:e.target.value})}
                   placeholder="Eenter Email" name={'email'} />

            <label htmlFor="title">Password</label>
            <input type="password"
                   onChange={(e)=>setUserData({...userData,password:e.target.value})}
                   placeholder="Eenter Password" name={'password'} />

            <button onClick={handleSignIn} type="submit">Sign In</button>
            {/*<br/>*/}
            {/*<Link  className={'link'} to={'/signup'}>Sign Up</Link>*/}
        </div>
    );
};

export default SignIn;