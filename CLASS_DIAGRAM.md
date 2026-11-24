# myRock class diagram

The boxes model components, modules and records. Blue boxes describe the current branch, green boxes describe database records, and dashed amber boxes describe planned functionality or a scaffold. The role hierarchy and the operations on the five database records are proposed domain behavior. The Vue components use the Composition API.

`+` marks public fields, events and operations. `-` marks private members. Templates, scoped styles and `<script setup>` bindings belong to their component. The project components declare zero props. The diagram names template actions and lifecycle callbacks after the operations they perform.

[Open the full-size diagram](class-diagram.svg)

```mermaid
---
config:
  look: classic
  htmlLabels: false
---
classDiagram
accTitle: myRock class diagram
accDescr: Vue views and navigation, Express controllers and repositories, MySQL records and the planned roles and services.
direction TB

namespace Frontend {
    class FrontendMain:::current {
        -mountTarget : String
        -style : CSS
        +mount()
    }
    class App:::current {
        -template : HTML
        -logo : Image
        -router : VueRouter
        -page : Location
        -goHome()
        -browseAreas()
    }
    class RouterView:::current {
        +name : String
        +route : Location
        +render()
    }
    class RouterLink:::current {
        +to : Location
        +activeClass : String
        +navigate()
    }
    class VueRouter:::current {
        +currentRoute : Location
        -history : History
        -routes : RouteConfig[]
        +push(location)
        +resolve(location)
    }
    class HomeView:::current {
        -template : HTML
        -style : CSS
        -hero : Image
        +emitBrowseAreas()
    }
    class ClimbingAreasView:::current {
        -template : HTML
        -style : CSS
        -apiUrl : String
        -areas : ClimbingArea[]
        -countries : String[]
        -filters : Object
        -visibleAreas : ClimbingArea[]
        -deletingId : Integer
        -deleteError : String
        -deleteMessage : String
        -loadAreas()
        -showDeleteBlocked(area)
        -deleteArea(area)
        -resetFilters()
    }
    class ClimbingAreaRecordView:::current {
        -template : HTML
        -apiUrl : String
        -page : Location
        -router : VueRouter
        -isNew : Boolean
        -isEditing : Boolean
        -isForm : Boolean
        -area : ClimbingArea
        -form : Object
        -loading : Boolean
        -loadError : String
        -saving : Boolean
        -saveError : String
        -emptyArea()
        -loadArea()
        -saveArea()
    }
    class RoutesView:::current {
        -template : HTML
        -areas : ClimbingArea[]
        -routes : Route[]
        -loading : Boolean
        -loadError : String
        -deletingId : Integer
        -deleteError : String
        -deleteMessage : String
        -filters : Object
        -appliedFilters : Object
        -grades : String[]
        -visibleRoutes : Route[]
        -emptyFilters()
        -loadCatalogue()
        -deleteRoute(route)
        -applyFilters()
        -resetFilters()
    }
    class RouteRecordView:::current {
        -template : HTML
        -page : Location
        -router : VueRouter
        -isNew : Boolean
        -isForm : Boolean
        -route : Route
        -areas : ClimbingArea[]
        -loading : Boolean
        -loadError : String
        -saving : Boolean
        -saveError : String
        -form : RouteForm
        -emptyRoute()
        -loadRoute()
        -saveRoute()
    }
    class RouteForm:::current {
        +route_name : String
        +area_id : Integer
        +route_type : String
        +difficulty_level : String
        +wall_profile : String
        +route_status : String
        +reset()
        +populate(route)
        +serialize()
    }
    class CatalogueClient:::current {
        +routeTypes : Option[]
        +wallProfiles : Option[]
        +routeStatuses : Option[]
        -apiUrl : String
        +requestCatalogue(path, options)
        +optionLabel(options, value)
    }
    class LogbookView:::current {
        -template : HTML
        -style : CSS
        -attempts : ClimbingAttempt[]
        -routes : Route[]
        -areas : ClimbingArea[]
        -completedAttempts : ClimbingAttempt[]
        -completedRoutes : Integer
        -successRate : Number
        -filters : Object
        -visibleAttempts : ClimbingAttempt[]
        -findRoute(routeId)
        -areaForRoute(routeId)
        -resetFilters()
        -formatDate(value)
    }
    class LogbookRecordView:::current {
        -template : HTML
        -page : Location
        -attempts : ClimbingAttempt[]
        -routes : Route[]
        -areas : ClimbingArea[]
        -isNew : Boolean
        -isEditing : Boolean
        -isForm : Boolean
        -attempt : ClimbingAttempt
        -form : Object
        -findAttempt(attemptId)
        -findRoute(routeId)
        -areaForRoute(routeId)
        -emptyAttempt()
        -loadForm()
        -formatDate(value)
    }
    class EquipmentView:::current {
        -template : HTML
        -style : CSS
        -areas : ClimbingArea[]
        -users : User[]
        -indoorGyms : ClimbingArea[]
        -equipmentList : Equipment[]
        -demoUserId : Integer
        -pendingGym : String
        -pendingStatus : String
        -appliedGym : String
        -appliedStatus : String
        -filteredEquipment : Equipment[]
        -availableCount : Integer
        -borrowedCount : Integer
        -maintenanceCount : Integer
        -page : Location
        -requestedId : Integer
        -requestedItem : Equipment
        -selectedItem : Equipment
        -applyFilters()
        -resetFilters()
        -borrowEquipment(item)
        -formatText(value)
        -formatNumber(id)
        -formatSize(size)
        -getStatus(item)
        -statusClass(item)
        -getGymName(areaId)
        -getBorrowerName(userId)
    }
    class EquipmentRecordView:::current {
        -template : HTML
        -style : CSS
        -page : Location
        -router : VueRouter
        -areas : ClimbingArea[]
        -users : User[]
        -indoorGyms : ClimbingArea[]
        -equipmentList : Equipment[]
        -equipmentId : Integer
        -isBorrowingMode : Boolean
        -isEditMode : Boolean
        -isShowMode : Boolean
        -currentEquipment : Equipment
        -backToEquipment : Location
        -allBorrowedEquipment : Equipment[]
        -activeBorrowers : User[]
        -selectedBorrower : User
        -form : Object
        -loadForm()
        -getUserBorrowedItems(userId)
        -returnBorrowedItem(item)
        -onConditionChange()
        -submitForm()
        -getGymAddress(areaId)
        -formatText(value)
        -formatNumber(id)
        -formatSize(size)
        -getStatus(item)
        -statusClass(item)
        -getGymName(areaId)
        -getBorrowerName(userId)
    }
    class AccountView:::planned {
        <<planned>>
        -template : HTML
        -mode : String
        -form : Object
        -error : String
        -register()
        -login()
    }
    class UserAdministrationView:::planned {
        <<planned>>
        -template : HTML
        -users : User[]
        -selectedUser : User
        -form : Object
        -loadUsers()
        -saveUser()
        -deleteUser(userId)
    }
    class WorldwideMapView:::planned {
        <<planned>>
        -template : HTML
        -areas : ClimbingArea[]
        -selectedArea : ClimbingArea
        -loadMarkers()
        -openArea(areaId)
    }
    class PersonalStatisticsView:::planned {
        <<planned>>
        -template : HTML
        -statistics : LogbookStatistics
        -loadStatistics()
    }
}

namespace Backend {
    class ExpressServer:::current {
        -app : Express
        -webPort : Integer
        -sessionSecret : String
        -allowedOrigin : String
        +listen()
        +health()
        -configureMiddleware()
        -mountRouters()
    }
    class ClimbingAreasController:::current {
        -router : Router
        -climbingAreasRepo : ClimbingAreasRepository
        +list()
        +show(areaId)
        +create(body)
        +update(areaId, body)
        +delete(areaId)
        -isValidAreaId(areaId)
        -validateArea(body)
        -areaListAction(request, response)
    }
    class RoutesController:::current {
        -router : Router
        -routesRepo : RoutesRepository
        +list()
        +show(routeId)
        +create(body)
        +update(routeId, body)
        +delete(routeId)
        -parseId(value)
        -validateRoute(body)
        -handleDatabaseError(error)
    }
    class LogbookController:::planned {
        <<planned>>
        -logbookRepo : LogbookRepository
        -auth : UserAuth
        +list()
        +show(attemptId)
        +create(body)
        +update(attemptId, body)
        +delete(attemptId)
        +statistics()
    }
    class EquipmentController:::planned {
        <<planned>>
        -equipmentRepo : EquipmentRepository
        -auth : UserAuth
        +list()
        +show(equipmentId)
        +create(body)
        +update(equipmentId, body)
        +delete(equipmentId)
        +borrow(equipmentId)
        +returnItem(equipmentId)
    }
    class AuthController:::planned {
        <<planned>>
        -auth : UserAuth
        +register(body)
        +login(credentials)
        +logout()
    }
    class UsersController:::planned {
        <<planned>>
        -usersRepo : UsersRepository
        -auth : UserAuth
        +list()
        +show(userId)
        +create(body)
        +update(userId, body)
        +delete(userId)
    }
    class UserAuth:::planned {
        <<planned>>
        -usersRepo : UsersRepository
        -session : Session
        +register(body)
        +authenticate(credentials)
        +logout()
        +requireClimber()
        +requireAdministrator()
    }
    class MyRockLogic:::planned {
        <<scaffold>>
        -pool : MySqlPool
        -climbingAreasRepo : ClimbingAreasRepository
        +getAllAreas()
    }
    class ClimbingAreasRepository:::current {
        -pool : MySqlPool
        +getAllAreas()
        +getAreaById(areaId)
        +createArea(area)
        +updateArea(areaId, area)
        +deleteArea(areaId)
        -areaValues(area)
    }
    class RoutesRepository:::current {
        -pool : MySqlPool
        -routeSelection : String
        +getAllRoutes()
        +getRouteById(routeId)
        +createRoute(route)
        +updateRoute(routeId, route)
        +deleteRoute(routeId)
        -routeValues(route)
    }
    class LogbookRepository:::planned {
        <<planned>>
        -pool : MySqlPool
        +findByUser(userId)
        +findByIdForUser(attemptId, userId)
        +createAttempt(attempt)
        +updateAttemptForUser(attempt, userId)
        +deleteAttemptForUser(attemptId, userId)
        +calculateStatistics(userId)
    }
    class EquipmentRepository:::planned {
        <<planned>>
        -pool : MySqlPool
        +getAllEquipment()
        +getEquipmentById(equipmentId)
        +createEquipment(item)
        +updateEquipment(equipmentId, item)
        +deleteEquipment(equipmentId)
        +borrowEquipment(equipmentId, userId)
        +returnEquipment(equipmentId, userId)
    }
    class UsersRepository:::planned {
        <<planned>>
        -pool : MySqlPool
        +getAllUsers()
        +getUserById(userId)
        +findByEmail(email)
        +createUser(user)
        +updateUser(userId, user)
        +deleteUser(userId)
    }
    class MySqlPool:::current {
        -host : String
        -user : String
        -password : String
        -database : String
        +execute(sql, parameters)
    }
}

namespace Domain {
    class PrototypeData:::current {
        <<JSON>>
        +ClimbingArea : ClimbingArea[]
        +Route : Route[]
        +ClimbingAttempt : ClimbingAttempt[]
        +Equipment : Equipment[]
        +User : User[]
        +load()
    }
    class ClimbingArea:::record {
        <<record>>
        +area_id : Integer
        +area_name : String
        +area_type : String
        +address : String
        +city : String
        +country : String
        +latitude : Decimal?
        +longitude : Decimal?
        +has_dependencies : Boolean
        +relocate(latitude, longitude)
        +canDelete()
    }
    class Route:::record {
        <<record>>
        +route_id : Integer
        +area_id : Integer
        +route_name : String
        +route_type : String
        +difficulty_level : String
        +wall_profile : String
        +route_status : String
        +area_name : String
        +relocate(areaId)
        +close()
        +reopen()
        +retire()
    }
    class ClimbingAttempt:::record {
        <<record>>
        +attempt_id : Integer
        +user_id : Integer
        +route_id : Integer
        +attempt_datetime : Timestamp
        +result : String
        +duration_seconds : Integer?
        +perceived_difficulty : Integer?
        +notes : String?
        +reviseResult(result)
        +updateNotes(notes)
    }
    class Equipment:::record {
        <<record>>
        +equipment_id : Integer
        +area_id : Integer
        +user_id : Integer?
        +equipment_type : String
        +equipment_weight : Decimal
        +equipment_size : String
        +equipment_availability : Boolean
        +equipment_condition : String
        +borrow(userId)
        +returnToGym()
        +markForMaintenance()
        +reactivate()
    }
    class User:::record {
        <<record>>
        +user_id : Integer
        +first_name : String
        +last_name : String
        +email : String
        +user_role : String
        +climbing_level : String
        +registration_date : Date
        -password_hash : String?
        +changeClimbingLevel(level)
        +changeRole(role)
        -verifyPassword(password)
    }
    class Visitor:::planned {
        <<planned>>
        +authenticated : Boolean
        +browseCatalogue()
        +viewMap()
        +register()
        +login()
    }
    class Climber:::planned {
        <<planned>>
        +account : User
        +recordAttempt(attempt)
        +manageOwnAttempts()
        +viewStatistics()
        +borrowEquipment(equipmentId)
        +returnEquipment(equipmentId)
        +logout()
    }
    class Administrator:::planned {
        <<planned>>
        +role : String
        +manageUsers()
        +manageAreas()
        +manageRoutes()
        +manageEquipment()
    }
    class LogbookStatistics:::planned {
        <<planned>>
        +totalAttempts : Integer
        +attemptedRoutes : Integer
        +completedRoutes : Integer
        +successRate : Number
        +calculate(attempts)
    }
}

FrontendMain ..> App : mounts
FrontendMain ..> VueRouter : installs
App *-- "1" RouterView : renders outlet
App *-- "5" RouterLink : renders menu
App ..> HomeView : handles browse-areas
App ..> VueRouter : reads and changes location
RouterView ..> VueRouter : resolves active component
RouterLink ..> VueRouter : resolves destination
VueRouter ..> HomeView : opens Explore
VueRouter ..> ClimbingAreasView : opens area list
VueRouter ..> ClimbingAreaRecordView : opens area record
VueRouter ..> RoutesView : opens route list
VueRouter ..> RouteRecordView : opens route record
VueRouter ..> LogbookView : opens logbook
VueRouter ..> LogbookRecordView : opens attempt record
VueRouter ..> EquipmentView : opens equipment list
VueRouter ..> EquipmentRecordView : opens equipment record

ClimbingAreasView ..> ClimbingAreasController : lists and deletes
ClimbingAreaRecordView ..> ClimbingAreasController : reads and saves
RoutesView ..> CatalogueClient : loads and deletes
RouteRecordView ..> CatalogueClient : loads and saves
RouteRecordView *-- "1" RouteForm : owns form state
RouteForm ..> Route : copies editable fields
CatalogueClient ..> RoutesController : sends route requests
CatalogueClient ..> ClimbingAreasController : gets area choices
LogbookView ..> PrototypeData : reads logbook samples
LogbookRecordView ..> PrototypeData : reads attempt samples
EquipmentView ..> PrototypeData : reads inventory samples
EquipmentRecordView ..> PrototypeData : reads borrower samples
PrototypeData o-- "0..*" ClimbingArea : area samples
PrototypeData o-- "0..*" Route : route samples
PrototypeData o-- "0..*" ClimbingAttempt : attempt samples
PrototypeData o-- "0..*" Equipment : inventory samples
PrototypeData o-- "0..*" User : user samples

ExpressServer ..> ClimbingAreasController : mounts
ExpressServer ..> RoutesController : mounts
ExpressServer ..> AuthController : planned mount
ExpressServer ..> UsersController : planned mount
ExpressServer ..> LogbookController : planned mount
ExpressServer ..> EquipmentController : planned mount
ClimbingAreasController ..> ClimbingAreasRepository : calls CRUD
RoutesController ..> RoutesRepository : calls CRUD
MyRockLogic ..> ClimbingAreasRepository : gathers areas
MyRockLogic ..> MySqlPool : imports pool
ClimbingAreasRepository ..> MySqlPool : runs SQL
ClimbingAreasRepository ..> ClimbingArea : maps rows
RoutesRepository ..> MySqlPool : runs SQL
RoutesRepository ..> Route : maps rows
RoutesRepository ..> ClimbingArea : joins area name

VueRouter ..> AccountView : planned account pages
VueRouter ..> UserAdministrationView : planned user administration
VueRouter ..> WorldwideMapView : planned map page
VueRouter ..> PersonalStatisticsView : planned statistics page
AccountView ..> AuthController : registers and signs in
UserAdministrationView ..> UsersController : manages users
WorldwideMapView ..> ClimbingAreasController : loads map markers
PersonalStatisticsView ..> LogbookController : requests own statistics
LogbookView ..> LogbookController : planned history and statistics
LogbookRecordView ..> LogbookController : planned attempt CRUD
EquipmentView ..> EquipmentController : planned inventory and borrowing
EquipmentRecordView ..> EquipmentController : planned item CRUD and returns
AuthController ..> UserAuth : starts and ends sessions
UsersController ..> UserAuth : checks administrator
LogbookController ..> UserAuth : scopes requests to climber
EquipmentController ..> UserAuth : checks role and borrower
ClimbingAreasController ..> UserAuth : planned write permissions
RoutesController ..> UserAuth : planned write permissions
UserAuth ..> UsersRepository : finds or creates account
UsersController ..> UsersRepository : calls user CRUD
LogbookController ..> LogbookRepository : calls attempt CRUD
EquipmentController ..> EquipmentRepository : calls inventory operations
UsersRepository ..> MySqlPool : runs SQL
LogbookRepository ..> MySqlPool : runs SQL
EquipmentRepository ..> MySqlPool : runs SQL
UsersRepository ..> User : maps accounts
LogbookRepository ..> ClimbingAttempt : maps attempts
EquipmentRepository ..> Equipment : maps inventory
LogbookRepository ..> LogbookStatistics : calculates totals
PersonalStatisticsView *-- "1" LogbookStatistics : holds displayed snapshot

Visitor <|-- Climber
Climber <|-- Administrator
Climber "1" -- "1" User : uses account
ClimbingArea "1" o-- "0..*" Route : groups
ClimbingArea "1" -- "0..*" Equipment : stores
User "1" -- "0..*" ClimbingAttempt : records
Route "1" -- "0..*" ClimbingAttempt : attempted on
User "0..1" -- "0..*" Equipment : currently borrows

classDef current fill:#eaf2fb,stroke:#5c7da6,color:#162d48
classDef record fill:#eaf5ed,stroke:#598368,color:#1b3926
classDef planned fill:#fff4dd,stroke:#9a732f,color:#503810,stroke-dasharray:5 3
```

The five record boxes follow the SQL schema. Route's `area_name` and ClimbingArea's `has_dependencies` are extra read fields supplied by the APIs. Today the database and repositories enforce or apply changes to records. RouteRecordView performs the RouteForm operations inline. PrototypeData loads through a JSON import. MyRockLogic is an unmounted scaffold. The Vue components keep their file names, and CatalogueClient represents the exports of [routes.js](frontend/src/data/routes.js).

## Why each relationship exists

### Navigation and current frontend

| UML relationship | Reason |
| --- | --- |
| FrontendMain → App, VueRouter | The entry point mounts App and installs VueRouter so the mounted app can resolve URLs. |
| App ◆— RouterView, RouterLink | App owns one outlet and five menu link instances. These instances are disposed with App. |
| App → HomeView | App handles HomeView's `browse-areas` event through the outlet to open Climbing Areas. |
| App → VueRouter | App reads the current location to highlight navigation and uses the router to go home or open Climbing Areas. |
| RouterView → VueRouter | The outlet needs the active route to choose what it renders. |
| RouterLink → VueRouter | A link resolves its destination and asks VueRouter to navigate there. |
| VueRouter → HomeView, ClimbingAreasView, RoutesView, LogbookView, EquipmentView | The router maps the Explore, Climbing Areas, Routes, My Logbook and Equipment list URLs to the corresponding views. |
| VueRouter → ClimbingAreaRecordView, RouteRecordView, LogbookRecordView, EquipmentRecordView | The router supplies the active location and ID. It reuses each view for Add, Show and Edit, with a borrowing mode for Equipment. |
| ClimbingAreasView → ClimbingAreasController | The list gets current areas and requests their deletion over HTTP. |
| ClimbingAreaRecordView → ClimbingAreasController | The record view reads one area and posts complete create or update forms. |
| RoutesView → CatalogueClient | The list uses the shared helper to load routes and choices, delete records and display labels. |
| RouteRecordView → CatalogueClient | The record view uses the same helper to load routes and choices, save forms and display labels. |
| RouteRecordView ◆— RouteForm | Each record view owns a reactive draft. It resets the draft when the route changes and disposes of it with the view. |
| RouteForm → Route | The form copies the six editable route fields and serializes them for a write. |
| CatalogueClient → RoutesController | The helper sends list, show, create, update and delete requests to the Routes API. |
| CatalogueClient → ClimbingAreasController | The helper gets valid climbing area choices from the existing area list endpoint. |
| LogbookView → PrototypeData | The current list reads demo attempts and uses sample routes and areas for filters, names and totals. |
| LogbookRecordView → PrototypeData | The current record view reads demo attempts and the sample routes and areas they reference. |
| EquipmentView → PrototypeData | The current list copies sample equipment and reads sample gyms and users for labels and borrowing. |
| EquipmentRecordView → PrototypeData | The current record view copies inventory and looks up gyms and borrowers. |
| PrototypeData ◇— ClimbingArea, Route, ClimbingAttempt, Equipment, User | The JSON fixture gathers independent sample records in five reusable collections. |

### API and persistence

| UML relationship | Reason |
| --- | --- |
| ExpressServer → ClimbingAreasController, RoutesController | Express mounts each router at its API prefix and forwards HTTP requests to it. |
| ClimbingAreasController → ClimbingAreasRepository | The controller validates requests and delegates area reads and writes to its repository. |
| RoutesController → RoutesRepository | The controller validates requests, delegates route reads and writes and maps database constraint errors to HTTP responses. |
| MyRockLogic → ClimbingAreasRepository, MySqlPool | The scaffold calls the repository to collect areas and imports the pool directly. |
| ClimbingAreasRepository → MySqlPool, ClimbingArea | The repository executes prepared SQL through the pool and maps area records. |
| RoutesRepository → MySqlPool, Route, ClimbingArea | The repository executes prepared SQL through the pool, maps route records and joins ClimbingArea to return each route's area name. |

### Planned functionality

| UML relationship | Reason |
| --- | --- |
| VueRouter → AccountView, UserAdministrationView, WorldwideMapView, PersonalStatisticsView | Planned URLs lead to the account forms, user management, worldwide map and personal statistics respectively. |
| AccountView → AuthController | Registration and login forms submit credentials to the authentication endpoints. |
| UserAdministrationView → UsersController | An administrator uses protected endpoints to list, read, create, change and delete accounts. |
| WorldwideMapView → ClimbingAreasController | Map markers can use the area coordinates already returned by the area API. |
| PersonalStatisticsView → LogbookController | The dashboard requests statistics scoped to the current user. |
| LogbookView, LogbookRecordView → LogbookController | The list needs the climber's history and totals. The record view needs that climber's individual attempt reads and writes. |
| EquipmentView, EquipmentRecordView → EquipmentController | The list needs inventory and borrow actions. The record view needs individual equipment records, writes and returns. |
| ExpressServer → AuthController, UsersController, LogbookController, EquipmentController | Each proposed API needs an Express router to receive requests. |
| AuthController → UserAuth | The authentication controller delegates registration, credential validation and session termination. |
| UsersController → UserAuth | Account administration requires an administrator. |
| LogbookController → UserAuth | The logged-in account determines which attempts and statistics the caller can access. |
| EquipmentController → UserAuth | The authenticated account determines borrower identity. The role determines inventory management permissions. |
| ClimbingAreasController, RoutesController → UserAuth | Area and route writes require an administrator in the planned permissions model. |
| UserAuth → UsersRepository | Authentication looks up accounts by unique email and registration stores a new account. |
| UsersController → UsersRepository | User CRUD needs persistent account storage. |
| LogbookController → LogbookRepository | Logbook operations need persistent records scoped by user ID. |
| EquipmentController → EquipmentRepository | Inventory updates and borrower changes need persistent equipment records. |
| UsersRepository, LogbookRepository, EquipmentRepository → MySqlPool | Each repository can use the same connection pool for its prepared SQL. |
| UsersRepository → User | The repository reads and saves account records. |
| LogbookRepository → ClimbingAttempt, LogbookStatistics | The repository reads and writes attempts and calculates totals from them. |
| EquipmentRepository → Equipment | The repository reads and writes inventory records, including the current borrower. |
| PersonalStatisticsView ◆— LogbookStatistics | The dashboard owns its displayed snapshot for the lifetime of the view and replaces it on reload. |
| Climber ▷ Visitor | A registered climber keeps public browsing and gains personal logbook and borrowing functions. |
| Administrator ▷ Climber | An administrator keeps climber functions and gains management permissions. Logbook ownership still applies. |
| Climber — User | A registered climber, including an administrator, uses one persisted user account as their identity. |

### Domain relationships

| UML relationship | Reason |
| --- | --- |
| ClimbingArea ◇— Route | One area groups zero to many routes. A route belongs to exactly one area and can be reassigned. |
| ClimbingArea — Equipment | Each item belongs to one indoor gym. A gym can hold zero to many items. |
| User — ClimbingAttempt | Each attempt is recorded by exactly one user. A user can record zero to many attempts. |
| Route — ClimbingAttempt | Each attempt targets exactly one route. A route can have zero to many attempts, which block its deletion. |
| User — Equipment | A user can borrow multiple items. Each item has zero or one current borrower. |

The domain associations use the foreign keys in [2_constraints.sql](data/2_constraints.sql). The planned views and permissions follow the [project scope](README.md#crud-functionality-by-page).
