import { defineStore } from "pinia";
import axios from "axios";

export const useFansStore = defineStore("fans", {
    state: () => ({
        fans: [],
        loading: false,
        error: null,
    }),

    actions: {
        async fetchFans(region) {
            if (!region) return;
            this.loading = true;
            this.error = null;
            try {
                const { data } = await axios.get(`/fans/region/${region}`);
                this.fans = data;
            } catch (err) {
                console.error("Failed to fetch fans", err);
                this.error = "Não foi possível carregar os torcedores.";
            } finally {
                this.loading = false;
            }
        },

        async fetchAllFans() {
            try {
                const { data } = await axios.get("/fans");
                return data;
            } catch (err) {
                console.error("Failed to fetch all fans", err);
                return [];
            }
        },

        async registerFan(email, region, photoFile, lat, lng, country) {
            this.loading = true;
            this.error = null;
            const formData = new FormData();
            formData.append("email", email);
            formData.append("region", region);
            formData.append("latitude", lat);
            formData.append("longitude", lng);
            formData.append("country", country);
            formData.append("photo", photoFile);

            try {
                await axios.post("/fans/register", formData, {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                });
                return true;
            } catch (err) {
                console.error("Failed to register fan", err);
                this.error = err.response?.data?.message || "Erro ao enviar sua foto.";
                return false;
            } finally {
                this.loading = false;
            }
        },

        getPhotoUrl(filename) {
            if (!filename) return "";
            // Usando a baseURL do axios ou hardcoded se necessário
            const baseUrl = axios.defaults.baseURL || "http://localhost:3000/";
            return `${baseUrl}fans/photo/${filename}`;
        }
    },
});
