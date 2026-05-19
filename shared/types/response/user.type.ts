/** Someone on Bubbly, as others see them. */
export interface Person {
  id: string;
  name: string;
  email: string; // partly hidden when they were found by number
}

/** The signed-in user. */
export interface Me extends Person {
  phoneNumber: string | null; // not confirmed, only used to be found
}

export interface FindPeopleResponse {
  success: boolean;
  status: string;
  message: string;
  data: { people: Person[] };
}
