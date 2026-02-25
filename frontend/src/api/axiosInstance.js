// import axios from "axios";

// const axiosInstance = axios.create({
//   baseURL: "http://localhost:5000",
//   withCredentials: true, // send cookies
// });

// axiosInstance.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     const originalRequest = error.config;

//     if (
//       (error.response?.status === 401 || error.response?.status === 403) &&
//       !originalRequest._retry
//     ) {
//       originalRequest._retry = true;

//       try {
//         await axios.post(
//           "http://localhost:5000/api/auth/refresh-token",
//           {},
//           { withCredentials: true },
//         );

//         // retry original request
//         return axiosInstance(originalRequest);
//       } catch (refreshError) {
//         // refresh token also expired → logout
//         window.location.href = "/login";
//       }
//     }

//     return Promise.reject(error);
//   },
// );

// export default axiosInstance;

import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "http://localhost:5000", // note the /api/auth prefix
  withCredentials: true,
});

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      (error.response?.status === 401 || error.response?.status === 403) &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        // Decide refresh-token URL based on original request path
        let refreshUrl = "/api/auth/student/refresh-token"; // default
        if (originalRequest.url.includes("/admin")) {
          refreshUrl = "/api/auth/admin/refresh-token";
        }

        await axios.post(refreshUrl, {}, { withCredentials: true });

        // retry original request
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // refresh token failed → redirect to proper login
        if (originalRequest.url.includes("/admin")) {
          window.location.href = "/login/admin";
        } else {
          window.location.href = "/login/student";
        }
      }
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;