import axios from 'axios';

export async function myCollections(data){
    return await axios.get("http://localhost:3000/api/myCollection", data)
}

export async function deleteCollections(data){
    return await axios.get("http://localhost:3000/api/editCollection", data)
}

export async function addCollection(data){
    return await axios.get("http://localhost:3000/api/addCollection", data)
}

export async function aiSuggestion(data){
    return await axios.get("http://localhost:3000/api/aiSuggestion", data)
}

export async function othersCollection(data){
    return await axios.get("http://localhost:3000/api/othersCollection", data)
}