import client from './client'

export const listUsers = () => client.get('/users')

export const createUser = ({ email, password, full_name, user_type }) =>
  client.post('/users', { email, password, full_name, user_type })
