import axios from 'axios';

export async function myCollections(data){
    return await axios.get("/api/myCollection", data)
}

export async function deleteCollections(data){
    return await axios.get("/api/editCollection", data)
}

export async function addCollection(data){
    return await axios.get("/api/addCollection", data)
}

export async function aiSuggestion(data){
    return await axios.get("/api/aiSuggestion", data)
}

export async function othersCollection(data){
    return await axios.get("/api/othersCollection", data)
}