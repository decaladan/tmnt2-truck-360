Hotspots = function(data,container,fps) {
    this.data = data;
    
    this.container = container;
    this.view;
    this.videoData = {
        height : 0,
        width : 0,
        top : 0,
        left : 0
    };
    this.videoData.fps = fps
    this.dispatcher = new Dispatcher();
};

Hotspots.prototype = {
    constructor : Hotspots,

    /*---------------------------------------------------
        INITIALIZER
    --------------------------------------------------*/
    init:function(){
        this.addView();
        this.data.hotspots.forEach(this.addHotspot.bind(this));
    }, 
    /*---------------------------------------------------
        GETTERS
    --------------------------------------------------*/
     
    /*---------------------------------------------------
        EVENT HANDLERS
    --------------------------------------------------*/
    onHotspotClick:function(event){
        var index = event.target.getAttribute("data-index");
        this.dispatcher.dispatch("HOTSPOT_CLICK",index);
    },

    /*--------------------------------------------------*/
    addView : function(){
        this.view = document.createElement("div");
        this.view.id = this.data.id;
        this.view.className = this.data.class;
        this.container.appendChild(this.view);
    },

    addHotspot:function(element, index){
        element.img.id = element.img.title = "hotspot"+index;
        element.img.className = element.class;
        element.img.setAttribute('data-index', index);
        this.view.appendChild(element.img);
        element.img.addEventListener("click",this.onHotspotClick.bind(this))
    },
    
    hide:function(){

    },
    
    render:function(time){
        this.frame =  Math.floor(time*this.videoData.fps)*3;
        this.data.hotspots.forEach(this.moveHotSpot.bind(this));
    },

    moveHotSpot:function (element,index){
        if(this.videoData.width>this.videoData.height){
            this.multiplier = this.videoData.width;
            var yoffset = (window.innerHeight - this.multiplier*720)/2;
        }
        else {
            this.multiplier = this.videoData.height;
            var yoffset = -1*((window.innerHeight - 720)/2);
        }
        this.x = -element.img.offsetWidth/2 + ((this.data.hotspots[index].position[this.frame])) * this.videoData.width;
        this.y = -element.img.offsetHeight/2 + ((this.data.hotspots[index].position[this.frame+1])) * this.videoData.width;
        //var yoffset = (window.innerHeight - this.multiplier*720)/2;

        this.y += yoffset;
       // this.x += xoffset;
        this.scale = this.data.hotspots[index].scale[this.frame]/100;
        this.transfromString = "translate("+this.x+"px,"+this.y+"px)";
        this.transfromString += " scale("+this.scale+","+this.scale+")";
        element.img.style.webkitTransform = this.transfromString;
        element.img.style.MozTransform = this.transfromString;
        element.img.style.msTransform = this.transfromString;
        element.img.style.OTransform = this.transfromString;
        element.img.style.transform = this.transfromString;
    },


};

