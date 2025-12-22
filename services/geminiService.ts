import { GoogleGenAI } from "@google/genai";
import { GenerateDocsParams } from "../types";

const getClient = () => {
    // In a real scenario, handle missing key gracefully
    const apiKey = process.env.API_KEY || '';
    if (!apiKey) {
        console.warn("API_KEY is missing. Mocking or failing usually happens here.");
    }
    return new GoogleGenAI({ apiKey });
};

export const generateCoverLetter = async (params: GenerateDocsParams): Promise<string> => {
    const ai = getClient();
    const modelId = 'gemini-2.5-flash';

    const prompt = `
        Rédige une lettre de motivation professionnelle pour un élève de Bac Pro MSPC (Maintenance des Systèmes de Production Connectés).
        
        Détails de l'élève :
        - Nom : ${params.studentName}
        - Niveau : ${params.studentLevel}
        - Compétences clés : ${params.skills.join(', ')}
        - Dates du stage (PFMP) : ${params.periodDates}
        
        Détails de l'entreprise cible :
        - Nom : ${params.companyName}
        - Adresse : ${params.companyAddress}
        
        Consignes :
        - Ton formel, poli et motivé.
        - Mets en avant la volonté d'apprendre sur le terrain.
        - Mentionne l'intérêt pour le secteur d'activité de l'entreprise.
        - La lettre doit être prête à être signée (ne pas mettre de placeholders [Date] si possible, utiliser la date d'aujourd'hui).
        - Format brut (pas de markdown complexe), juste des paragraphes.
    `;

    try {
        const response = await ai.models.generateContent({
            model: modelId,
            contents: prompt,
            config: {
                temperature: 0.7,
            }
        });
        return response.text || "Erreur lors de la génération de la lettre.";
    } catch (error) {
        console.error("Gemini API Error:", error);
        return "Impossible de générer la lettre pour le moment. Veuillez réessayer plus tard ou vérifier la clé API.";
    }
};

export const generateCVDescription = async (params: GenerateDocsParams): Promise<string> => {
    const ai = getClient();
    const modelId = 'gemini-2.5-flash';

    const prompt = `
        Génère une courte section "Profil / Accroche" pour le CV d'un élève en Bac Pro MSPC.
        
        L'élève : ${params.studentName}, niveau ${params.studentLevel}.
        Compétences : ${params.skills.join(', ')}.
        Objectif : Trouver un stage chez ${params.companyName} pour la période ${params.periodDates}.
        
        Reste concis (3-4 phrases maximum). Professionnel et dynamique.
    `;

    try {
        const response = await ai.models.generateContent({
            model: modelId,
            contents: prompt,
        });
        return response.text || "Erreur lors de la génération du profil.";
    } catch (error) {
        console.error("Gemini API Error:", error);
        return "Profil non disponible.";
    }
};