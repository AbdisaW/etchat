import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';



// path to users.txt
const dataPath = path.join('data', 'users.txt');

//  ensure file exists
if(!fs.existsSync(dataPath)){
    fs.writeFileSync(dataPath, '[]')
}

//check if file is empty -> create default admin

const data = fs.readFileSync(dataPath, 'utf-8');
if(data === '[]') {
    const defaultAdmin =[
        {
            id: uuidv4(),
            name: 'Admin User',
            email: 'admin@gmail.com',
            password: 'admin123',
            role: 'admin',
            createdAt: new Date().toISOString()
        }
    ];
    fs.writeFileSync(dataPath, JSON.stringify(defaultAdmin, null, 2));
    console.log('default admin created');
    
}
//Read all users from the file

export function readUsers(){
    const data = fs.readFileSync(dataPath, 'utf-8');
    return JSON.parse(data);

}  

// Write users to the file, save users in to users.txt

export function writeUsers(users){
    fs.writeFileSync(dataPath, JSON.stringify(users, null, 2));

}
