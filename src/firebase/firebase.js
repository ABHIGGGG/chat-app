import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
//onSnapshot = Firestore’s real-time subscription for documents/collections. It listens for changes and updates data in real-time.
//serverTimestamp = Generates a timestamp based on the server's time, ensuring consistency across different clients.
import { addDoc, collection, doc, getDoc, getDocs, getFirestore, onSnapshot, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBrST8xxZY3LSkjL0xSemC6pOOSusRuQTE",
  authDomain: "app-9b57c.firebaseapp.com",
  projectId: "app-9b57c",
  storageBucket: "app-9b57c.firebasestorage.app",
  messagingSenderId: "917313321167",
  appId: "1:917313321167:web:c5e43718ab0e3679791fba"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);


export const listenForChats = (setChats) => {
    const chatsRef = collection(db, "chats");
    //chatlist is updated in real-time whenever there is a change in the chats collection
    //onSnapshot sets up a listener for real-time updates to the chats collection.
    //Whenever there is a change in the chats collection, the provided callback function is executed with the latest snapshot of the collection.
    //This allows the application to react to changes in real-time, ensuring that the chat list is always up-to-date without requiring manual refreshes.
    const unsubscribe = onSnapshot(chatsRef, (snapshot) => {
        const chatList = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));

        //Keeps only chats where the logged-in user (auth.currentUser.email) is one of the participants.
        const filteredChats = chatList.filter((chat) => chat?.users?.some((user) => user.email === auth.currentUser.email));

        setChats(filteredChats);
    });

    return unsubscribe;
};

// Function to send a message in a chat
// It creates a new message document in the messages sub-collection of the specified chat
// It also updates the lastMessage and lastMessageTimestamp fields in the chat document
// chatId is the id of the chat where the message is being sent 
// user1 and user2 are the uids of the two users in the chat
export const sendMessage = async (messageText, chatId, user1, user2) => {
    const chatRef = doc(db, "chats", chatId);

    const user1Doc = await getDoc(doc(db, "users", user1));
    const user2Doc = await getDoc(doc(db, "users", user2));

    console.log(user1Doc);
    console.log(user2Doc);

    const user1Data = user1Doc.data();
    const user2Data = user2Doc.data();

    const chatDoc = await getDoc(chatRef);
    if (!chatDoc.exists()) {
        await setDoc(chatRef, {
            users: [user1Data, user2Data],
            lastMessage: messageText,
            lastMessageTimestamp: serverTimestamp(),
        });
    } else {
        await updateDoc(chatRef, {
            lastMessage: messageText,
            lastMessageTimestamp: serverTimestamp(),
        });
    }

    const messageRef = collection(db, "chats", chatId, "messages");

    await addDoc(messageRef, {
        text: messageText,
        sender: auth.currentUser.email,
        timestamp: serverTimestamp(),
    });
};

export const listenForMessages = (chatId, setMessages) => {
    const chatRef = collection(db, "chats", chatId, "messages");
    onSnapshot(chatRef, (snapshot) => {
        const messages = snapshot.docs.map((doc) => doc.data());
        setMessages(messages);
    });
};

// Function to update user images 
 export async function updateUsersImages() {
     // Step 1: Fetch the users collection from Firestore
     const usersRef = collection(db, "users");
     const querySnapshot = await getDocs(usersRef);

    // Step 2: Loop through the users and update the image field using `for...of`
     let index = 1; // Start with img=1

     // Use a for...of loop to handle async calls sequentially
     for (const docSnapshot of querySnapshot.docs) {
         const userDoc = doc(db, "users", docSnapshot.id);

      // Construct the new image URL
        const imageUrl = `https://i.pravatar.cc/150?img=${index}`;

         // Step 3: Update the user document with the new image URL
         await updateDoc(userDoc, {
             image: imageUrl, // assuming 'image' is the field to update
         });

         index++; // Increment the image number for the next user
     }

    console.log("All user images updated successfully!");
 }

export { auth, db };
