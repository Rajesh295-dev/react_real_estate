import { defer } from "react-router-dom";
import apiRequest from "./apiRequest"

export const singlePageLoader = async ({ request, params }) => {
    const res = await apiRequest("/posts/" + params.id)
    return res.data;
}

export const listPageLoader = async ({ request, params }) => {

    const query = request.url.split("?")[1];
    const postPromise = await apiRequest("/posts?" + query)
    return defer({
        postResponse: postPromise
    })
}

// export const profilePageLoader = async () => {
//     const postPromise = await apiRequest("/users/profilePosts")
//     const chatPromise = await apiRequest("/chats")
//     return defer({
//         postResponse: postPromise,
//         chatResponse: chatPromise,
//     })
// }


export const profilePageLoader = async () => {
    try {
        const postPromise = apiRequest.get("/users/profilePosts");
        const chatPromise = apiRequest.get("/chats");

        return defer({
            postResponse: postPromise,
            chatResponse: chatPromise,
        });
    } catch (error) {
        console.error("Error in profilePageLoader:", error.response || error.message);
        throw new Response("Failed to load profile data. Please log in again.", {
            status: 401, // Set appropriate status code
        });
    }
};

