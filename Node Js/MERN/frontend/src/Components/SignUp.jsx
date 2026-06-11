import React, {useEffect, useState} from 'react';
import '../style/addtask.css';
import {Link, useNavigate} from "react-router-dom";
import Cookies from "universal-cookie";
import { authAPI } from '../services/api';

const SignUp = () => {
    // const cookies = new Cookies();
    const [userData,setUserData]=useState();
    const cookies = new Cookies();
    const navigate = useNavigate();
    useEffect(() => {
        if (localStorage.getItem('userdata')) {
            navigate('/');
        }
    }, []);
    const handleSignUp= async ()=>{
        const result = await authAPI.signup(userData);
        console.log("result", result);

        if (result.success){
            cookies.set("token",result.data?.token);
            localStorage.setItem('userdata',userData?.email)
            navigate('/signin')
        }
        else {
            alert(result.error || "Invalid Credentials");
            navigate('/signup');
        }
    }
    return (
        <div className={'container'}>
            <h1>Sign Up</h1>
                <label htmlFor="title">Name</label>
                <input type="text"
                       onChange={(e)=>setUserData({...userData,name:e.target.value})}
                       placeholder="Eenter Name" name={'name'} />

            <label htmlFor="title">Email</label>
            <input type="email"
                   onChange={(e)=>setUserData({...userData,email:e.target.value})}
                   placeholder="Eenter Email" name={'email'} />

            <label htmlFor="title">Password</label>
            <input type="password"
                   onChange={(e)=>setUserData({...userData,password:e.target.value})}
                   placeholder="Eenter Password" name={'password'} />

            <button onClick={handleSignUp} type="submit">Sign Up</button>
            {/*<br/>*/}
            {/*<Link className={'link'} to={'/signin'}>Sign In</Link>*/}
        </div>
    );
};

export default SignUp;