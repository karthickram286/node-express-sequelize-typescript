let myName: string = "John";
let numberOfWheels: number = 4;
let isStudent: boolean = true;

const myName2 = "Bob"
type UserRole = "admin" | "user" | "guest";
let role: UserRole = "admin";
// let role2: UserRole = "none";

type Address = {
    street: string;
    city: string;
    state: string;
}

type Person = {
  name: string;
  age: number;
  isStudent: boolean;
  address?: Address;
}

type ImmutablePerson = Readonly<Person>

const person1: Person = {
  name: "John",
  age: 20,
  isStudent: true,
}

let person2: ImmutablePerson = {
    name: "Cant change the name",
    age: 21,
    isStudent: false
}

let people: Person[] = [];
people.push(person1);

function getPerson(identifier: string | number): Person {
    const person = (typeof identifier === "string")
        ? people.find(person => person.name === identifier)
        : people.find(person => person.age === identifier);
    
    if (!person) {
        throw new Error(`Person not found with identifier: ${identifier}`);
    }
    
    return person;
}

function updatePerson(person: Person, updates: Partial<Person>): Person {
    
    return { ...person, ...updates };
}

function addNewPerson(newUser: Omit<Person, "id" | "age">): Person {
    
    const newPerson = {
        id: people.length + 1,
        age: 21,
        ...newUser,
    }
    people.push(newPerson);
    return newPerson;
}

function addToArray<T>(array: T[], item: T): T[] {
    array.push(item);
    return array;
}

addToArray<Person>(people, person1);
addToArray<Person>(people, person2);


function displayPerson(person: Person): void {
    console.log(`Name: ${person.name}, Age: ${person.age}, Is Student: ${person.isStudent}`);
    console.log(`Address: ${person.address?.street}, ${person.address?.city}, ${person.address?.state}`);
}

displayPerson(person1);
displayPerson(getPerson("John"));
displayPerson(updatePerson(person1, { name: "Jane" , isStudent: false }));
displayPerson(getPerson(20));