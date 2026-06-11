import './style/App.css'
import NavBar from "./Components/NavBar.jsx";
import {Route, Routes} from 'react-router-dom';
import TaskListPage from "./Components/TaskListPage.jsx";
import AddTaskListPage from "./Components/AddTaskListPage.jsx";
import SignUp from "./Components/SignUp.jsx";
import SignIn from "./Components/SignIn.jsx";
import Protected from "./Components/Protected.jsx";

function App() {

    return (
        <>
            <NavBar/>
            <Routes>
                <Route path="/" element={
                    <Protected><TaskListPage/></Protected>
                    }
                />
                <Route path="/add-list" element={<Protected><AddTaskListPage/></Protected>}/>
                <Route path="/signup" element={<SignUp/>}/>
                <Route path="/signin" element={<SignIn/>}/>
            </Routes>
        </>
    )
}

export default App
