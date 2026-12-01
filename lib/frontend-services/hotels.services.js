export const getActiveHotels = async (limit, page) => {
  try {
    const response = await fetch(`/api/hotels?status=active&limit=${limit}&page=${page}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
        },
    }); 
    if (!response.ok) {
        throw new Error(`Error fetching active hotels: ${response.statusText}`);
    }
    const data = await response.json();
    return data.data;
  }
    catch (error) {
        console.error("Error in getActiveHotels:", error);
        return [];
    }
};