import client from './client'

export const login = (email, password) =>{
    return client.post('/auth/login', {email, password})
}

export const getProfile = () =>{
    return client.get('auth/profile')
}