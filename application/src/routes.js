import axios from 'axios';

export async function myCollections(data){
    return await axios.get("http://localhost:30081/api/myCollection", data)
}

export async function deleteCollections(data){
    return await axios.get("http://localhost:30081/api/editCollection", data)
}

export async function addCollection(data){
    return await axios.get("http://localhost:30081/api/addCollection", data)
}

export async function aiSuggestion(data){
    return await axios.get("http://localhost:30081/api/aiSuggestion", data)
}

export async function othersCollection(data){
    return await axios.get("http://localhost:30081/api/othersCollection", data)
}