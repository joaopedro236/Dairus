
export default async function activeUser({ setErrorMessage, isExit = false }) {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/${isExit ? "inactiveUser" : "activeUser"}`,
      {
        method: "PATCH",
        credentials: "include",
        keepalive: isExit
      }
    );

    if (!isExit) {
      const data = await response.json();

      if (data?.Error) {
        setErrorMessage(data.Error);
      }
    }
  } catch (error) {
    if (!isExit) {
      setErrorMessage(error);
    }
  }
}
