export function getStrengthColor(strength){
      switch(strength){
        case "Very Weak": return "red";
        case "Weak": return "red";
        case "Medium": return "yellow";
        case "Strong": return "#78b85fff";
        case "Very Strong": return "#6ECF48" 
      }
  }