"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FablClient = void 0;
const axios_1 = __importDefault(require("axios"));
class FablClient {
    constructor(agent) {
        this.axiosInstance = axios_1.default.create({
            httpAgent: undefined,
            httpsAgent: agent,
            validateStatus: () => true 
        });
    }
    async fetchRss(uri) {
        const url = `https://fabl.api.bbci.co.uk/module/rss?uri=${encodeURIComponent(uri)}`;
        const res = await this.axiosInstance.get(url);
        if (res.status < 200 || res.status >= 300) {
            throw new Error(`API request failed with status ${res.status}`);
        }
        return res.data;
    }
   
    async fetchRss2(uri) {
        const url = `https://fabl.api.bbci.co.uk/module/rss?uri=${encodeURIComponent(uri)}`;
        const res = await fetch(url);
        if (res.status < 200 || res.status >= 300) {
            throw new Error(`API request failed with status ${res.status}`);
        }
        return res.json();
    }
    async fetchTopic(topicId) {
        const url = `https://fabl.api.bbci.co.uk/module/topic?id=${encodeURIComponent(topicId)}`;
        const res = await this.axiosInstance.get(url);
        if (res.status < 200 || res.status >= 300) {
            throw new Error(`API request failed with status ${res.status}`);
        }
        return res.data;
    }
    async fetchContentSummaries(curationId) {
        const url = `https://fabl.api.bbci.co.uk/module/content-summaries?urn=${encodeURIComponent(curationId)}`;
        const res = await this.axiosInstance.get(url);
        if (res.status < 200 || res.status >= 300) {
            throw new Error(`Content summaries API request failed with status ${res.status}`);
        }
        return res.data;
    }
}
exports.FablClient = FablClient;
