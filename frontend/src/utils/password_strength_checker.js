export function password_strength_checker(password){
    let score = 0;
    const rules = {
        length : /(?=.{8,})/,
        uppercase: /(?=.*[A-Z])/,
        lowercase: /(?=.*[a-z])/,
        specialCharacters: /(?=.*[!@#$%^&*()?/><.,])/,
        number: /(?=.*\d)/
    }

    if (rules.length.test(password)){
        score+=1;
    }
    if (rules.lowercase.test(password)){
        score+=1;
    }if (rules.uppercase.test(password)){
        score+=1;
    }if (rules.number.test(password)){
        score+=1;
    }if (rules.specialCharacters.test(password)){
        score+=1;
    }
    let strength = '';
    switch(score){
        case 0:
        case 1:
            strength = 'Very Weak'
            break
        case 2:
            strength = 'Weak'
            break
        case 3:
            strength = 'Medium'
            break
        case 4:
            strength = 'Strong'
            break
        case 5:
            strength = 'Very Strong'
    }
    return{strength}
};