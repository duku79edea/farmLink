import api from "../utils/apiConfig.js";

export async function getHealthCheck(){
    const response =  await api.get('/heatlh')
    return response.data
}