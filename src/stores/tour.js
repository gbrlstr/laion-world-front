import { defineStore } from "pinia";
import toursData from "../assets/data/tours.json";

export const useTourStore = defineStore("tour", {
    state: () => {
        return {
            tours: [],
        };
    },
    getters: {
        //
    },
    actions: {
        setup() {
            this.getTours();
        },
        getTours() {
            this.tours = toursData;
            return Promise.resolve(this.toursData);
        },
    },
});
