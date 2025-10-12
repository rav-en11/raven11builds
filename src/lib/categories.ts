// Shared categories state
let categories = [
  "Electronics",
  "Computers", 
  "Accessories",
  "Mobile Phones",
  "Tablets",
  "Audio",
  "Gaming",
  "Wearables"
];

export const getCategories = () => categories;

export const addCategory = (category: string) => {
  if (!categories.includes(category)) {
    categories.push(category);
  }
};

export const removeCategory = (category: string) => {
  categories = categories.filter(cat => cat !== category);
};

export const setCategories = (newCategories: string[]) => {
  categories = newCategories;
};