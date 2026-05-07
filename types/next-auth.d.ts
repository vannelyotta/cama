import { DefaultSession } from "next-auth"

declare module "next-auth" {
    interface Session {
        user: {
            id: string 
            role: string 
            ecoleId: string 
            nom: string 
            prenom: string 
            force_password_change: boolean

        } & DefaultSession["user"]
    }

    interface User {
        role: string 
        ecoleId: string | null 
        nom: string 
        prenom: string 
        force_password_change: boolean
    }
}

declare module "next-auth/jwt" {
    interface jwt {
        id: string 
        role: string 
        ecoleId: string 
        nom: string 
        prenom: string
        force_password_change: boolean
    }
}