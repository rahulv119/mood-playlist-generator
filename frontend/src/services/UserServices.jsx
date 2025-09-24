export async function fetchUsers() {
    try {
        const response = await fetch("http://localhost:3000/login");
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json(); 
        return data;
    } catch (error) {
        console.error("Failed to fetch users:", error);
        return null;
    }
}