import apiRequest from "./apiRequest";

export const singlePageLoader = async ({ params, request }) => {
  const response = await apiRequest.get(
    `/posts/${encodeURIComponent(params.id)}`, { signal: request.signal }
  );

  return response.data;
};

export const listPageLoader = ({ request }) => {
  const { search } = new URL(request.url);

  return ({
    postResponse: apiRequest.get(`/posts${search}`, { signal: request.signal }),
  });
};

export const profilePageLoader = ({ request }) => {
  return ({
    postResponse: apiRequest.get("/users/profilePosts", { signal: request.signal }),
    chatResponse: apiRequest.get("/chats", { signal: request.signal }),
  });
};
