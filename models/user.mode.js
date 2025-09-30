import { readUsers, writeUsers } from "../services/db.service.js";
import { v4 as uuidv4 } from "uuid";

export class User{
    constructor (data){
        this.id = uuidv4();
        this.name = data.name;
        this.email = data.email.toLowerCase();
        this.password = data.password;
        this.role = data.role || 'user';
        this.createdAt =data.createdAt;


    }
// Remove password before sending user to client
    toJSON() {
        return {
            id : this.id,
            name : this.name,
            email: this.email,
            role : this.role,
            createdAt : this.createdAt
        };
        
    }

    static create ({name, email, password, role = 'user'}){
        const users = readUsers();

        // Prevent duplicate emails

        if(users.find(u => u.email === email.toLowerCase())){
            throw new Error('Email already exists');
        }

        // prevent creating more admins

        if(role === 'admin' && users.find(u => u.role === 'admin')){
            throw new Error('Admin user already exists');
        }

        const newUser = new User({ name, email, password, role });
        users.push(newUser);
        writeUsers(users);

        return newUser;

    }

    //Optional: get all users

    static getAll(){
        return readUsers();
    }
}