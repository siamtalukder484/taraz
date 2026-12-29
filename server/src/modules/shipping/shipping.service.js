const ApiError = require("../../utils/ApiError");

// Delivery charges in taka. "Inside Dhaka" is Dhaka district.
const INSIDE_DHAKA = 60;
const OUTSIDE_DHAKA = 120;

const DISTRICTS = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura", "Brahmanbaria", "Chandpur",
  "Chapainawabganj", "Chattogram", "Chuadanga", "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur", "Faridpur",
  "Feni", "Gaibandha", "Gazipur", "Gopalganj", "Habiganj", "Jamalpur", "Jashore", "Jhalokathi",
  "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna", "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur",
  "Lalmonirhat", "Madaripur", "Magura", "Manikganj", "Meherpur", "Moulvibazar", "Munshiganj", "Mymensingh",
  "Naogaon", "Narail", "Narayanganj", "Narsingdi", "Natore", "Netrokona", "Nilphamari", "Noakhali",
  "Pabna", "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi", "Rangamati", "Rangpur",
  "Satkhira", "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj", "Sylhet", "Tangail", "Thakurgaon",
];

const chargeFor = (district) => {
  if (!DISTRICTS.includes(district)) throw new ApiError(400, "Choose a district");
  return district === "Dhaka" ? INSIDE_DHAKA : OUTSIDE_DHAKA;
};

// What the address form and checkout page need.
const options = () => ({
  districts: DISTRICTS.map((name) => ({ name, charge: chargeFor(name) })),
  insideDhaka: INSIDE_DHAKA,
  outsideDhaka: OUTSIDE_DHAKA,
});

module.exports = { DISTRICTS, chargeFor, options };
