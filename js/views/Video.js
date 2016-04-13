Video = function(info,container) {

	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.container = container;
	this.info = info;
	this.view;
	this.mp4Src;
	this.webmSrc;

	this.mouse = {};
	this.mouse.x = 0;
	this.mouse.oldPos = 0;
	this.canPlay = false;
	this.mouseDown = false;

};

Video.prototype = {

    constructor : Video,

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/
    
    init:function(webm,mp4){
        this.view = document.createElement("video");

        this.view.className = this.info.class;
        this.view.id = this.info.id;

        this.addSource(this.webmSrc,"video/webm;");
        this.addSource(this.mp4Src,"video/mp4;");

		if(this.container) {
			this.container.appendChild(this.view);
		}
		this.bindEvents();
	},

    addSource:function(src,type){

    	var source = document.createElement("source"); 
		source.type = type;
		source.src = src ;
		this.view.appendChild(source);
    },

    bindEvents:function(){
    	if(Detectizr.device.type=="desktop"){
			this.container.addEventListener('mousemove', this.onMouseMove.bind(this), false);
        	this.container.addEventListener('mousedown', this.onMouseDown.bind(this), false);
        	this.container.addEventListener('mouseup', this.onMouseUp.bind(this), false);
		}else{
			//this.view.addEventListener('click', app.onTab.bind(this), false);
 			//this.view.addEventListener('touchmove',app.onTouchMove.bind(this), false); 
		}
    },

    unBindEvents:function(){
    	if(Detectizr.device.type=="desktop"){
			this.container.removeEventListener('mousemove', this.onMouseMove.bind, false);
        	this.container.removeEventListener('mousedown', this.onMouseDown, false);
        	this.container.removeEventListener('mouseup', this.onMouseUp, false);
		}else{
			//this.view.addEventListener('click', app.onTab.bind(this), false);
 			//this.view.addEventListener('touchmove',app.onTouchMove.bind(this), false); 
		}
    },
    
    getVideoData:function(){
    	var obj ={};
    	obj.top = this.view.getBoundingClientRect().top;
		obj.left = this.view.getBoundingClientRect().left;
    	obj.width = this.view.offsetWidth/this.info.width;
    	obj.height = this.view.offsetHeight/this.info.height;
    	obj.fps = this.info.fps;
    	return obj;
    },

    /*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/
	onMouseDown:function(event){
        this.mouseDown = true;
        this.canPlay = true;
        if(this.stopTween){
        	this.stopTween.kill();
        }
    },

    onMouseUp:function(event){
        this.mouseDown = false;
        this.stopTween = TweenMax.delayedCall(this.info.stopTime,function(){ this.canPlay = false }.bind(this));
    },

    onMouseMove:function(event){
       	if(this.mouseDown){
			this.mouse.x = (event.clientX / window.innerWidth );
            this.setVideoDirection();
        }
    },

    onTouchMove:function (event) {
    	this.mouse.x = (event.targetTouches[0].pageX / window.innerWidth );
    	this.setVideoDirection();
    },
    
    onTab:function(event){
        this.view.play();
        this.view.pause();
        this.container.removeEventListener('click', app.onTab, false);
   	},

   	/*---------------------------------------------------
		FUNCTIONS
	--------------------------------------------------*/
	
    setVideoDirection:function(){
		if(this.mouse.x < this.mouse.oldPos){
			this.info.direction = -1;
		}

        else{
			this.info.direction = 1 ;        	
        }  

		var num = this.info.direction * this.info.speed;

       	if(this.timeTween){
			this.timeTween.kill();       		
       	}

       	this.timeTween = TweenMax.to(this.info,this.info.vidEaseTime,{ time:"+="+num, ease: Power2.easeOut, overwrite:true });	

		this.mouse.oldPos = this.mouse.x;
	},

	render:function(){
		if(this.canPlay){
			this.view.currentTime = this.info.time;
			if(this.info.time < 0){
				this.info.time = this.info.duration;
			}
			else{
				if (this.info.time > this.info.duration){
					this.info.time = 0;
				} 
			}
		}
	}
};

