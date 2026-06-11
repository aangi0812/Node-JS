import { UserDataList } from "../model/userModel.js";

export function handleUser (req, res)  {

    const userData = UserDataList();
    console.log("userData",userData);
    
    res.render('user', { user: userData });


};