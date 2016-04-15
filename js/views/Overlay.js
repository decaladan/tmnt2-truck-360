Overlay = function(data) {
	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.data = data;
  	this.view = document.getElementById("overlay");
  	this.dispatcher = new Dispatcher();
};

Overlay.prototype = {
    constructor : Overlay,
	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/

    init:function(){
        this.bindEvents();
    },

	/*---------------------------------------------------
		SUPPOSED PUBLIC METHODS
	--------------------------------------------------*/

    show:function(){
    	this.view.style.display = "block";
    },

	/*--------------------------------------------------*/

	
    /*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/
	onOverlayClosed:function(event){
		this.hide();
	},

	/*---------------------------------------------------
		FUNCTIONS 
	--------------------------------------------------*/

	bindEvents:function(){
    	this.view.addEventListener("click",this.onOverlayClosed.bind(this));
    },

    hide:function(){
    	this.view.style.display = "none";
    	this.dispatcher.dispatch("OVERLAY_HIDE");
	}
};
