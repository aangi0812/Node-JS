import React, {useEffect, useState} from 'react';
import '../style/list.css';
import {useNavigate} from "react-router-dom";
import { taskAPI } from '../services/api';

const TaskListPage = () => {
    const [tasksData, setTasksData] = useState([]);

    const [selectedTask,setSelectedTask] =useState([]);
    const navigate = useNavigate();
    const getListData = async () => {
        const result = await taskAPI.getTasks();
        if (result.success) {
            setTasksData(result.data);
        } else {
            setTasksData([]);
            alert(result.error || "Failed to fetch tasks");
        }
    }
    useEffect(() => {
        getListData();
    }, []);


    const handleDeleteTask = async (id) => {
        const result = await taskAPI.deleteTask(id);
        if (result.success) {
            getListData();
        } else {
            alert(result.error || "Failed to delete task");
        }
    }
    const handleEditTask = async (id) => {
        const result = await taskAPI.getTaskById(id);
        if (result.success) {
            navigate('/add-list', { state: { task: result.data } });
        } else {
            alert(result.error || "Failed to get task");
        }
    }
    const handleCheckboxChange = (id) => {
        console.log("id",id)
        if(selectedTask.includes(id)) {
            let items = selectedTask.filter(item => item !== id);
            setSelectedTask([items]);
        }
        else {
            setSelectedTask([...selectedTask, id]);
        }
    }
    const handleAllCheckboxChange = (e) => {
        if(e.target.checked) {
            let selectedTask = tasksData.map(task => task._id);
            setSelectedTask(selectedTask);
        }
        else{
            setSelectedTask([]);
        }
    }
    const handleAllDeleteTask = async () => {
        const result = await taskAPI.deleteMultipleTasks(selectedTask);
        if (result.success) {
            getListData();
        } else {
            alert(result.error || "Failed to delete tasks");
        }
    }
    return (
        <div className={"list-container"}>

            <h1>Task List</h1>
            <button style={{width:"auto",marginLeft:"20px"}} className={'delete-button'} onClick={handleAllDeleteTask}>Selected Delete</button>
            <ul className={'tasks-list'}>
                <li className={'tasks-header'}>
                    <strong><input type="checkbox" name={'selectedCheck'} onChange={(e) => handleAllCheckboxChange(e)} /></strong>
                </li>
                <li className={'tasks-header'}>
                    <strong>No</strong>
                </li>
                <li className={'tasks-header'}>
                    <strong>Title</strong>
                </li>
                <li className={'tasks-header'}>
                    <strong>Description</strong>
                </li>
                <li className={'tasks-header'}>
                    <strong>Action</strong>
                </li>

                {tasksData?.map((tak, index) => (
                    <React.Fragment key={tak?._id ?? index}>
                        <li className={'tasks-item'}>
                        <input type="checkbox" name={'selectedCheck'} checked={selectedTask.includes(tak?._id)} onChange={(e) => handleCheckboxChange(tak?._id)} />
                        </li>
                        <li className={'tasks-item'}>
                            {index + 1}
                        </li>
                        <li className={'tasks-item'}>
                            {tak?.title}
                        </li>
                        <li className={'tasks-item'}>
                            {tak?.description}
                        </li>
                        <li className={'tasks-item'}>
                            <div className={'action-buttons'}>
                                <button className={'delete-button'} onClick={() => handleDeleteTask(tak?._id)}>Delete</button>
                                <button className={'edit-button'} onClick={() => handleEditTask(tak?._id)}>Edit</button>
                            </div>
                        </li>

                    </React.Fragment>
                ))}

            </ul>

        </div>
    );
};

export default TaskListPage;