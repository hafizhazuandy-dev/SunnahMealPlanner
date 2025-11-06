
function showPrompt(message, defaultValue = '') {
    return new Promise((resolve) => {
        
        const backdrop = document.createElement('div');
        backdrop.className = 'modal-backdrop';
        backdrop.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <h3>${message}</h3>
                </div>
                <div class="modal-body">
                    <input type="text" id="modal-input" value="${defaultValue}" placeholder="Enter value...">
                </div>
                <div class="modal-footer">
                    <button id="modal-cancel">Cancel</button>
                    <button id="modal-ok">OK</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(backdrop);
        
        const input = document.getElementById('modal-input');
        input.focus();
        input.select();
        
        
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                document.getElementById('modal-ok').click();
            }
        });
        
       
        document.getElementById('modal-ok').addEventListener('click', () => {
            const value = input.value.trim();
            document.body.removeChild(backdrop);
            resolve(value);
        });
        
        document.getElementById('modal-cancel').addEventListener('click', () => {
            document.body.removeChild(backdrop);
            resolve(null);
        });
    });
}

function showAlert(message) {
    return new Promise((resolve) => {
        const backdrop = document.createElement('div');
        backdrop.className = 'modal-backdrop';
        backdrop.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <h3>Notification</h3>
                </div>
                <div class="modal-body">
                    <p>${message}</p>
                </div>
                <div class="modal-footer">
                    <button id="modal-ok">OK</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(backdrop);
        
        document.getElementById('modal-ok').addEventListener('click', () => {
            document.body.removeChild(backdrop);
            resolve();
        });
    });
}

function showConfirm(message) {
    return new Promise((resolve) => {
        const backdrop = document.createElement('div');
        backdrop.className = 'modal-backdrop';
        backdrop.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <h3>Confirm</h3>
                </div>
                <div class="modal-body">
                    <p>${message}</p>
                </div>
                <div class="modal-footer">
                    <button id="modal-cancel">Cancel</button>
                    <button id="modal-ok">OK</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(backdrop);
        
        document.getElementById('modal-ok').addEventListener('click', () => {
            document.body.removeChild(backdrop);
            resolve(true);
        });
        
        document.getElementById('modal-cancel').addEventListener('click', () => {
            document.body.removeChild(backdrop);
            resolve(false);
        });
    });
}


document.getElementById('nav-search').addEventListener('click', () => {
    showScreen('search-screen');
});

document.getElementById('nav-mealplan').addEventListener('click', () => {
    showScreen('mealplan-screen');
    loadMealPlan();
});

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}


const API_KEY = '62d1132796e24f01b5821ccde8f30450'; 
const searchBtn = document.getElementById('search-btn');
const ingredientInput = document.getElementById('ingredient-input');
const recipeResults = document.getElementById('recipe-results');

searchBtn.addEventListener('click', fetchRecipes);

ingredientInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        fetchRecipes();
    }
});

async function fetchRecipes() {
    const ingredients = ingredientInput.value.trim();
    
    if (!ingredients) {
        showAlert('Please enter some Sunnah ingredients! (e.g., dates, olives, honey, yogurt)');
        return;
    }

    recipeResults.innerHTML = '<p class="loading"> Searching for recipes with ' + ingredients + '...</p>';
    searchBtn.disabled = true;
    searchBtn.textContent = 'Searching...';

    try {
        const url = `https://api.spoonacular.com/recipes/findByIngredients?apiKey=${API_KEY}&ingredients=${encodeURIComponent(ingredients)}&number=12&ranking=2&ignorePantry=true`;
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }
        
        const recipes = await response.json();
        displayRecipes(recipes);
        
    } catch (error) {
        console.error('Error fetching recipes:', error);
        recipeResults.innerHTML = `
            <div class="error">
                <p> Failed to fetch recipes. Please check:</p>
                <ul>
                    <li>Your internet connection</li>
                    <li>That your API key is correct</li>
                    <li>That you haven't exceeded API limits</li>
                </ul>
                <p><strong>Debug info:</strong> ${error.message}</p>
            </div>
        `;
    } finally {
        searchBtn.disabled = false;
        searchBtn.textContent = 'Find Recipes';
    }
}

function displayRecipes(recipes) {
    if (!recipes || recipes.length === 0) {
        recipeResults.innerHTML = '<p class="no-results">No recipes found. Try different Sunnah ingredients like: dates, olives, honey, figs, pomegranate, milk...</p>';
        return;
    }

    recipeResults.innerHTML = '';

    recipes.forEach(recipe => {
        const recipeCard = document.createElement('div');
        recipeCard.className = 'recipe-card';
        recipeCard.innerHTML = `
            <img src="${recipe.image}" alt="${recipe.title}" onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
            <div class="recipe-info">
                <h3>${recipe.title}</h3>
                <div class="recipe-stats">
                    <span class="used"> Used: ${recipe.usedIngredientCount}</span>
                    <span class="missing"> Missing: ${recipe.missedIngredientCount}</span>
                </div>
                <div class="ingredients">
                    <strong>Used Ingredients:</strong>
                    <ul>
                        ${recipe.usedIngredients.map(ing => `<li>${ing.original}</li>`).join('')}
                    </ul>
                    ${recipe.missedIngredients.length > 0 ? `
                    <strong>Missing Ingredients:</strong>
                    <ul>
                        ${recipe.missedIngredients.map(ing => `<li>${ing.original}</li>`).join('')}
                    </ul>
                    ` : ''}
                </div>
                <button class="add-to-plan-btn" data-recipe='${JSON.stringify(recipe).replace(/'/g, "&apos;")}'>
                    📝 Add to Meal Plan
                </button>
            </div>
        `;
        recipeResults.appendChild(recipeCard);
    });

    document.querySelectorAll('.add-to-plan-btn').forEach(button => {
        button.addEventListener('click', (event) => {
            const recipeData = JSON.parse(event.target.getAttribute('data-recipe'));
            addRecipeToMealPlan(recipeData);
        });
    });
}



function loadMealPlan() {
    const mealPlanContainer = document.getElementById('mealplan-container');
    let mealPlan = JSON.parse(localStorage.getItem('sunnahMealPlan')) || [];
    
    mealPlanContainer.innerHTML = '';
    
    if (mealPlan.length === 0) {
        mealPlanContainer.innerHTML = `
            <div class="placeholder">
                <h3>Your Meal Plan is Empty</h3>
                <p>Search for recipes and click "Add to Meal Plan" to get started!</p>
                <p>You can also create empty days and add recipes manually.</p>
            </div>
        `;
        return;
    }
    
    mealPlan.forEach((day, dayIndex) => {
        const dayCard = document.createElement('div');
        dayCard.className = 'day-card';
        dayCard.innerHTML = `
            <div class="day-header">
                <h3>${day.dayName}</h3>
                <button class="delete-day-btn" data-day="${dayIndex}">🗑️</button>
            </div>
            <div class="meals-list">
                ${day.recipes.length === 0 ? 
                    '<p class="no-meals">No meals planned for this day</p>' : 
                    day.recipes.map((recipe, recipeIndex) => `
                        <div class="meal-item">
                            <div class="meal-info">
                                <strong>${recipe.title}</strong>
                                ${recipe.notes ? `<small>${recipe.notes}</small>` : ''}
                            </div>
                            <div class="meal-actions">
                                <button class="edit-meal-btn" data-day="${dayIndex}" data-recipe="${recipeIndex}">✏️</button>
                                <button class="delete-meal-btn" data-day="${dayIndex}" data-recipe="${recipeIndex}">🗑️</button>
                            </div>
                        </div>
                    `).join('')
                }
            </div>
            <button class="add-recipe-to-day" data-day="${dayIndex}">+ Add Recipe</button>
        `;
        mealPlanContainer.appendChild(dayCard);
    });
    
    attachMealPlanEventListeners();
}

function attachMealPlanEventListeners() {
    document.querySelectorAll('.add-recipe-to-day').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const dayIndex = e.target.getAttribute('data-day');
            addRecipeToDay(dayIndex);
        });
    });
    
    document.querySelectorAll('.edit-meal-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const dayIndex = e.target.getAttribute('data-day');
            const recipeIndex = e.target.getAttribute('data-recipe');
            editMeal(dayIndex, recipeIndex);
        });
    });
    
    document.querySelectorAll('.delete-meal-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const dayIndex = e.target.getAttribute('data-day');
            const recipeIndex = e.target.getAttribute('data-recipe');
            deleteMeal(dayIndex, recipeIndex);
        });
    });
    
    document.querySelectorAll('.delete-day-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const dayIndex = e.target.getAttribute('data-day');
            deleteDay(dayIndex);
        });
    });
}


document.getElementById('add-day-btn').addEventListener('click', async function() {
    const dayName = await showPrompt('Enter day (e.g., Monday, Tuesday):', 'Monday');
    
    if (dayName && dayName.trim()) {
        let mealPlan = JSON.parse(localStorage.getItem('sunnahMealPlan')) || [];
        mealPlan.push({ 
            dayName: dayName.trim(), 
            recipes: [] 
        });
        localStorage.setItem('sunnahMealPlan', JSON.stringify(mealPlan));
        loadMealPlan();
        showAlert(' Day "' + dayName + '" added successfully!');
    } else if (dayName === '') {
        showAlert('Please enter a day name.');
    }
});


async function addRecipeToDay(dayIndex) {
    const recipeTitle = await showPrompt('Enter recipe name:');
    if (recipeTitle && recipeTitle.trim()) {
        let mealPlan = JSON.parse(localStorage.getItem('sunnahMealPlan')) || [];
        mealPlan[dayIndex].recipes.push({
            title: recipeTitle.trim(),
            notes: '',
            addedDate: new Date().toLocaleDateString()
        });
        localStorage.setItem('sunnahMealPlan', JSON.stringify(mealPlan));
        loadMealPlan();
    }
}

async function editMeal(dayIndex, recipeIndex) {
    let mealPlan = JSON.parse(localStorage.getItem('sunnahMealPlan')) || [];
    const meal = mealPlan[dayIndex].recipes[recipeIndex];
    
    const newTitle = await showPrompt('Edit recipe name:', meal.title);
    if (newTitle === null) return;
    
    const newNotes = await showPrompt('Add or edit notes:', meal.notes || '');
    
    if (newTitle.trim()) {
        meal.title = newTitle.trim();
        meal.notes = newNotes || '';
        localStorage.setItem('sunnahMealPlan', JSON.stringify(mealPlan));
        loadMealPlan();
    }
}


async function deleteMeal(dayIndex, recipeIndex) {
    const confirmed = await showConfirm('Are you sure you want to delete this meal?');
    if (confirmed) {
        let mealPlan = JSON.parse(localStorage.getItem('sunnahMealPlan')) || [];
        mealPlan[dayIndex].recipes.splice(recipeIndex, 1);
        localStorage.setItem('sunnahMealPlan', JSON.stringify(mealPlan));
        loadMealPlan();
    }
}


async function deleteDay(dayIndex) {
    const confirmed = await showConfirm('Are you sure you want to delete this entire day and all its meals?');
    if (confirmed) {
        let mealPlan = JSON.parse(localStorage.getItem('sunnahMealPlan')) || [];
        mealPlan.splice(dayIndex, 1);
        localStorage.setItem('sunnahMealPlan', JSON.stringify(mealPlan));
        loadMealPlan();
    }
}


async function addRecipeToMealPlan(recipe) {
    let mealPlan = JSON.parse(localStorage.getItem('sunnahMealPlan')) || [];
    
    if (mealPlan.length === 0) {
        const createDay = await showConfirm('You need to create a day first for your meal plan. Would you like to create one now?');
        if (createDay) {
            const dayName = await showPrompt('Enter day name (e.g., Monday, Tuesday):', 'Monday');
            if (dayName && dayName.trim()) {
                mealPlan.push({ 
                    dayName: dayName.trim(), 
                    recipes: [] 
                });
            } else {
                return;
            }
        } else {
            return;
        }
    }
    
    let dayOptions = mealPlan.map((day, index) => `${index + 1}. ${day.dayName}`).join('\n');
    const dayChoice = await showPrompt(
        `Which day would you like to add "${recipe.title}" to?
        \n\n${dayOptions}\n\n`,
        '1'
    );
    
    const dayIndex = parseInt(dayChoice) - 1;
    
    if (dayIndex >= 0 && dayIndex < mealPlan.length) {
        mealPlan[dayIndex].recipes.push({
            title: recipe.title,
            notes: `From search • Used ingredients: ${recipe.usedIngredientCount}, Missing: ${recipe.missedIngredientCount}`,
            addedDate: new Date().toLocaleDateString(),
            image: recipe.image,
            source: 'api-search'
        });
        
        localStorage.setItem('sunnahMealPlan', JSON.stringify(mealPlan));
        showAlert(`"${recipe.title}" added to ${mealPlan[dayIndex].dayName}!`);
        showScreen('mealplan-screen');
        loadMealPlan();
    } else {
        showAlert('Invalid day selection. Please try again.');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    showScreen('search-screen');
});