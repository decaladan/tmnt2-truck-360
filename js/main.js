var app = {
	settings:{
		name: 'Teenage Mutant Ninja Turtles: Out of the Shadows',
	},

	init : function(){
		console.log('init called');
		this.bindEvents();
	},

	bindEvents : function(){

	},
};

window.onload = app.init();