// Authentication and login/logout logic
let isLoggedIn = false;
let currentStudent = null;

const studentsList = [
  { id: "U18ER22S0001", name: "POOJASHREE K" },
  { id: "U18ER22S0002", name: "YOGALAKSHMI K" },
  { id: "U18ER22S0003", name: "JEEVAN K J" },
  { id: "U18ER22S0004", name: "R RAJSHEKAR" },
  { id: "U18ER22S0005", name: "HARISHA A" },
  { id: "U18ER22S0006", name: "MANOJ KUMAR N" },
  { id: "U18ER22S0007", name: "BINDUSHREE U S" },
  { id: "U18ER22S0008", name: "ANANYA S" },
  { id: "U18ER22S0009", name: "ANJAIL VISHWAKARMA A" },
  { id: "U18ER22S0010", name: "PRAVEEN KUMAR T" },
  { id: "U18ER22S0011", name: "LEKHANA B M" },
  { id: "U18ER22S0012", name: "KALPANA J S" },
  { id: "U18ER22S0013", name: "SWATHI GIRISH GALAGALI" },
  { id: "U18ER22S0014", name: "M THULASI RAM" },
  { id: "U18ER22S0015", name: "AGALYA N A" },
  { id: "U18ER22S0016", name: "CHINMAYI H P" },
  { id: "U18ER22S0017", name: "BINDUSHREE K S" },
  { id: "U18ER22S0018", name: "DHANYASHREE K H" },
  { id: "U18ER22S0019", name: "KRUTHIKA J" },
  { id: "U18ER22S0020", name: "DARSHIN S" },
  { id: "U18ER22S0021", name: "SYEDA SALMA" },
  { id: "U18ER22S0022", name: "AMRUTHA N S" },
  { id: "U18ER22S0023", name: "ABISHA J" },
  { id: "U18ER22S0024", name: "MALA R" },
  { id: "U18ER22S0025", name: "VIKAS N L" },
  { id: "U18ER22S0026", name: "NEHA U" },
  { id: "U18ER22S0027", name: "ZAINAB R" },
  { id: "U18ER22S0028", name: "YASHASWINI" },
  { id: "U18ER22S0029", name: "HARSHITHA M (MANGESH B M)" },
  { id: "U18ER22S0030", name: "LATHISHREE G C" },
  { id: "U18ER22S0031", name: "VIDHIYASHREE H" },
  { id: "U18ER22S0032", name: "SKANDA M U UMESH" },
  { id: "U18ER22S0034", name: "SPANDANA S" },
  { id: "U18ER22S0035", name: "KAVYA G" },
  { id: "U18ER22S0036", name: "DEEPA M D" },
  { id: "U18ER22S0037", name: "VASAVI R" },
  { id: "U18ER22S0038", name: "PRACHIPRABHA R NAYAK" },
  { id: "U18ER22S0039", name: "V S SHREEVISINU" },
  { id: "U18ER22S0040", name: "MIRTHUFASHNI S" },
  { id: "U18ER22S0041", name: "M GAGAN" },
  { id: "U18ER22S0042", name: "V VARSHITHA" },
  { id: "U18ER22S0043", name: "T P KEERTHANA" },
  { id: "U18ER22S0044", name: "MANOJ M" },
  { id: "U18ER22S0046", name: "DEEPAK R" },
  { id: "U18ER22S0047", name: "RISHEET C" },
  { id: "U18ER22S0048", name: "LAVANYA M" },
  { id: "U18ER22S0049", name: "KEERTHANA G" },
  { id: "U18ER22S0050", name: "DEGA DEEPAK" },
  { id: "U18ER22S0051", name: "MEGHANA R" },
  { id: "U18ER22S0052", name: "RUCHITHA N" },
  { id: "U18ER22S0053", name: "NANDAN R" },
  { id: "U18ER22S0055", name: "CHAYA L K" },
  { id: "U18ER22S0056", name: "RAMYA N" },
  { id: "U18ER22S0058", name: "ANJALI N" },
  { id: "U18ER22S0057", name: "CHAITHANYA S" },
  { id: "U18ER22S0059", name: "ABDUL REIYAZ Z" },
  { id: "U18ER22S0060", name: "HARSHITHA M (K S MOHAN KUMAR)" }
];

function studentLogout() {
  currentStudent = null;
  document.getElementById("studentPortal").classList.add("hidden");
  document.getElementById("welcomeModal").classList.remove("hidden");
  document.getElementById("welcomeContent").style.display = "block";
  document.getElementById("studentLoginFormContainer").style.display = "none";
  document.getElementById("adminLoginFormContainer").style.display = "none";
}

function adminLogout() {
  isLoggedIn = false;
  currentStudent = null;
  window.location.reload();
}
