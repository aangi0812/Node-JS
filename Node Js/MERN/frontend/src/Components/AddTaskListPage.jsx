import React, {useEffect, useState} from 'react';
import '../style/addtask.css';
import { useLocation, useNavigate } from 'react-router-dom';
import { taskAPI } from '../services/api';

const AddTaskListPage = () => {
    const [tasksData, setTasksData] = useState({});
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        console.log("location",location)
        const task = location?.state?.task;
        console.log("task",task)
        if (task) {
            setTasksData(task);
        }
    }, [location?.state?.task]);
    console.log("taskData",tasksData)
    const handleAddTask = async(e) => {
        e.preventDefault();

        try {
            const isEditMode = Boolean(tasksData?._id);
            let result;

            if (isEditMode) {
                result = await taskAPI.updateTask(tasksData._id, tasksData);
            } else {
                result = await taskAPI.addTask(tasksData);
            }

            if (result.success) {
                navigate('/');
            } else {
                alert(result.error || "Failed to save task");
            }

        } catch (error) {
            console.error('Save task failed:', error);
            alert("Failed to save task");
        }
    }
    return (
        <div className={'container'}>
            <h1>{tasksData?._id ? 'Update' : 'Add'} Add Task List</h1>
           <form onSubmit={handleAddTask}>
               <label htmlFor="title">Title</label>
               <input type="text"
                      onChange={(e)=>setTasksData({...tasksData,title: e.target.value})}
                      value={tasksData?.title ?? ''}
                      placeholder="Eneter Title" name={'title'} />
               <label htmlFor="description">Description</label>
               <textarea name="description"
                         onChange={(e)=>setTasksData({...tasksData,description: e.target.value})}
                         value={tasksData?.description ?? ''}
                         id="description" rows="4"></textarea>
              <button type="submit">{tasksData?._id ? 'Update' : 'Add '} Task</button>
           </form>
        </div>
    );
};

export default AddTaskListPage;