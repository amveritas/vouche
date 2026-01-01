import womanInCafe from "@assets/generated_images/portrait_of_a_smiling_young_woman_in_a_cafe.png";
import stylishMan from "@assets/generated_images/portrait_of_a_stylish_young_man_outdoors.png";
import creativeWoman from "@assets/generated_images/portrait_of_a_creative_woman_in_a_studio.png";
import friendlyMan from "@assets/generated_images/portrait_of_a_friendly_man_in_a_library.png";

export const currentUser = {
  id: "u1",
  name: "Alex",
  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop"
};

export const matches = [
  {
    id: "m1",
    name: "Sarah",
    age: 25,
    job: "Interior Designer",
    image: womanInCafe,
    vouchedBy: "Jordan",
    vouchNote: "Sarah has the same weird sense of humor as you. Plus she's obsessed with mid-century furniture.",
    intent: "Long term",
    location: "Brooklyn, NY",
    mutualFriends: 3,
    bio: "Coffee snob, gallery hopper, and aspiring ceramicist. Looking for someone to explore the city with."
  },
  {
    id: "m2",
    name: "David",
    age: 28,
    job: "Architect",
    image: stylishMan,
    vouchedBy: "Emily",
    vouchNote: "David is the most thoughtful guy I know. You both love hiking and architecture, it's a no-brainer.",
    intent: "Marriage",
    location: "Manhattan, NY",
    mutualFriends: 5,
    bio: "Building things by day, exploring nature by weekend. Love a good jazz bar and deep conversations."
  },
  {
    id: "m3",
    name: "Maya",
    age: 30,
    job: "Art Director",
    image: creativeWoman,
    vouchedBy: "Liam",
    vouchNote: "Maya is pure creative energy. She needs someone grounded but adventurous like you.",
    intent: "Short term",
    location: "Queens, NY",
    mutualFriends: 2,
    bio: "Visual storyteller. Always chasing the perfect light. Let's go to a museum and critique everything."
  },
  {
    id: "m4",
    name: "James",
    age: 27,
    job: "Writer",
    image: friendlyMan,
    vouchedBy: "Sophia",
    vouchNote: "James is incredibly smart and kind. You guys would talk for hours about books.",
    intent: "Friends with benefits",
    location: "Brooklyn, NY",
    mutualFriends: 4,
    bio: "Bookworm with a travel bug. Currently writing my first novel. Looking for inspiration and good company."
  }
];

export const matchmakers = [
  {
    id: "mm1",
    name: "Jordan",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    matchesMade: 12,
    successfulDates: 8,
    points: 4500,
    rank: 1
  },
  {
    id: "mm2",
    name: "Emily",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    matchesMade: 9,
    successfulDates: 7,
    points: 3800,
    rank: 2
  },
  {
    id: "mm3",
    name: "Liam",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
    matchesMade: 15,
    successfulDates: 5,
    points: 3200,
    rank: 3
  }
];