import React, { useState, useEffect } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import Navlinks from "./components/Navlinks";
import Chatbox from "./components/Chatbox";
import Chatlist from "./components/Chatlist";
import { auth } from "./firebase/firebase";

const App = () => {
    // State to toggle between Login and Register components
    const [isLogin, setIsLogin] = useState(true);
    // State to hold the currently authenticated user
    const [user, setUser] = useState(null);
    const [selectedUser, setSelectedUser] = useState(null);

    
    
    useEffect(() => {

        // Set the initial user state when the component mounts
        const currentUser = auth.currentUser;
        if (currentUser) {
            setUser(currentUser);
        }

        //This sets up a real-time listener for authentication state changes.
        //It automatically runs whenever:A user logs in,A user logs out, or A session expires
        const unsubscribe = auth.onAuthStateChanged((user) => {
            setUser(user);
        });

        // Cleanup the listener when the component unmounts
        return () => unsubscribe();
    }, []);


    return (
        <div>
            {user ? (
                //lg is for large screen and flex-row is for horizontal alignment
                //for small screen it will be flex-col
                <div className="flex lg:flex-row flex-col items-start w-[100%]">
                    <Navlinks />
                    <Chatlist selectedUser={selectedUser} setSelectedUser={setSelectedUser} />
                    <Chatbox selectedUser={selectedUser} setSelectedUser={setSelectedUser} />
                </div>
            ) : (
                //islogin is true then show login component else show register component 
                //it is passed as props to both components so that they can toggle the state 
                <div>{isLogin ? <Login isLogin={isLogin} setIsLogin={setIsLogin} /> : <Register isLogin={isLogin} setIsLogin={setIsLogin} />}</div>
            )}
        </div>
    );
};

export default App;
