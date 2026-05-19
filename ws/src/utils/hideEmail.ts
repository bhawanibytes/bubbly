/** meera.iyer@gmail.com -> m•••@gmail.com, for people who only know the number */
export const hideEmail = (email: string) =>
    `${email[0]}•••${email.slice(email.lastIndexOf("@"))}`
