class Entity
{
    constructor(x,y)
    {
        this.x=x;
        this.y=y;
    }
}
class MovingEntity extends Entity
{
    constructor(x,y,v)
    {
        super(x,y);
        this.v=v;
        this.target_component=-1;
        this.holding_component=false;
        this.energy_used=0;
        this.distance_traveled=0;
    }
    reset()
    {
        this.target_component=-1;
        this.holding_component=false;
        this.energy_used=0;
        this.distance_traveled=0;
    }
    move()
    {
        if(this.holding_component)
        {
            
        }
        else
        {
            if(this.target_component!=-1)
            {
                const angle=Math.atan2(components[this.target_component].y-this.y,components[this.target_component].x-this.x);
                this.x+=this.v*Math.cos(angle);
                this.y+=this.v*Math.sin(angle);

                const distance=Math.sqrt(Math.pow((components[this.target_component].x-this.x),2)+Math.pow((components[this.target_component].y-this.y),2));

                if(distance<this.v)
                {
                    this.energy_used+=this.v*this.v;
                    this.distance_traveled+=distance;

                    components[this.target_component].added=true;
                    this.find_target_component();
                }
                else
                {
                    this.distance_traveled+=this.v;
                    this.energy_used+=this.v*this.v;
                }
            }
        }
    }
}
class Human extends MovingEntity
{
    static size=20;
    constructor(x,y,v)
    {
        super(x,y,v);
        this.find_target_component();
    }
    draw()
    {
        ctx.fillStyle="#bea06d";
        ctx.beginPath();
        ctx.arc(this.x,this.y,Human.size,0,2*Math.PI);
        ctx.fill();
        ctx.closePath();
    }
    
    //Human and Robot Priorities are Different
    find_target_component()
    {
        this.target_component=-1;
        let min_distance=100000;
        for(let i=0;i<components.length;i++)
        {
            const distance=Math.sqrt(Math.pow((components[i].x-this.x),2)+Math.pow((components[i].y-this.y),2));
            if(distance<min_distance&&!components[i].targeted&&!components[i].added)
            {
                this.target_component=i;
                min_distance=distance;
            }
        }
        if(this.target_component!=-1)
        {
            components[this.target_component].targeted=true;
        }
    }
}
class Robot extends MovingEntity
{
    static size=20;
    constructor(x,y,v)
    {
        super(x,y,v);
        this.find_target_component();
    }
    draw()
    {
        ctx.fillStyle="#71707aff";
        ctx.beginPath();
        ctx.arc(this.x,this.y,Robot.size,0,2*Math.PI);
        ctx.fill();
        ctx.closePath();
    }

    //Human and Robot Priorities are Different
    find_target_component()
    {
        this.target_component=-1;
        let min_distance=100000;
        for(let i=0;i<components.length;i++)
        {
            const distance=Math.sqrt(Math.pow((components[i].x-this.x),2)+Math.pow((components[i].y-this.y),2));
            if(distance<min_distance&&!components[i].targeted&&!components[i].added)
            {
                this.target_component=i;
                min_distance=distance;
            }
        }
        if(this.target_component!=-1)
        {
            components[this.target_component].targeted=true;
        }
    }
}
class Component extends Entity
{
    static size=20;
    
    constructor(x,y,index,weight=-1)
    {
        super(x,y);
        this.index=index;
        this.weight=weight;

        this.added=false;
        this.targeted=false;
    }
    draw()
    {
        if(this.added)
        {
            ctx.fillStyle="#4d54b6ff";
        }
        else
        {
            ctx.fillStyle="#191c48ff";
        }
        ctx.beginPath();
        ctx.arc(this.x,this.y,Component.size,0,2*Math.PI);
        ctx.fill();
        ctx.closePath();
    }
}
function clear()
{
    ctx.fillStyle="#77d099ff";
    ctx.fillRect(0,0,c.width,c.height);
}
function draw()
{
    clear();

    //Move arms
    for(let arm of arms)
    {
        arm.move();
    }

    //Draw arms and components
    for(let component of components)
    {
        component.draw();
    }
    for(let arm of arms)
    {
        arm.draw();
    }
}
function setup()
{
    components=[];
    for(let i=0;i<8;i++)
    {
        const x=Math.floor(Math.random()*c.width-Component.size)+2*Component.size;
        const y=Math.floor(Math.random()*c.height-Component.size)+2*Component.size;
        components.push(new Component(x,y,i));
    }

    arms=[];
    arms.push(new Human(c.width-Human.size,c.height/2,10));
    arms.push(new Robot(Robot.size,c.height/2,5));
}

let arms=[];
let components=[];
let c=document.getElementById("mycanvas");
let ctx=c.getContext("2d");

setup();
setInterval(draw,33);