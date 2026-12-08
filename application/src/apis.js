import axios from 'axios';

export async function login(data){
    return await axios.post("http://localhost:3000/api/users/login", data)
}

export async function myCollections(data){
    return await axios.post("http://localhost:3000/api/myCollection", data)
}

export async function othersCollection(data){
    return await axios.post("http://localhost:3000/api/othersCollection", data)
}

export async function deleteCollections(data){
    return await axios.post("http://localhost:3000/api/deleteCollection", data)
}

export async function addCollection(data){
    return await axios.post("http://localhost:3000/api/addCollection", data)
}

export async function aiSuggestion(data){
    return await axios.post("http://localhost:3000/api/aiSuggestion", data)
}

export async function getGames(data){
    return await axios.post("http://localhost:3000/api/games", data)
}

export async function reviewDelete(data){
    return await axios.post("http://localhost:3000/api/review/delete", data)
}

export async function reviewGetAll(data){
    return await axios.post("http://localhost:3000/api/review/getall", data)
}

export async function reviewAdd(data){
    return await axios.post("http://localhost:3000/api/review/add", data)
}

